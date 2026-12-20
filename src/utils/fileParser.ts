import mammoth from 'mammoth';
import { PDFDocument } from 'pdf-lib';
import type {
  PastedImageAttachment,
  ReferenceLink,
  UploadedDocAttachment,
  UploadedTextAttachment,
} from '../types.ts';
import { createId } from './storage.ts';

export const MAX_WHOLE_BOOK_FILE_BYTES = 180 * 1024 * 1024; // 180 MB max local file in browser
export const MAX_SLICED_PDF_BYTES = 12 * 1024 * 1024; // 12 MB sent to server per sliced range
export const MAX_SLICED_PAGES = 30; // Keep requests fast & accurate

export interface ParsedFileBatch {
  documents: UploadedDocAttachment[];
  textFiles: UploadedTextAttachment[];
  images: PastedImageAttachment[];
  notices: string[];
}

export interface SliceRangePreview {
  effectiveFrom: number | null;
  effectiveTo: number | null;
  sliceCount: number;
  warning: string | null;
  willSlice: boolean;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không thể đọc tệp đã chọn.'));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Không thể đọc tệp văn bản.'));
    reader.readAsText(file, 'utf-8');
  });
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function computePdfSlicePreview(
  pageCount: number | undefined,
  fromPageStr: string,
  toPageStr: string,
  pageOffset = 0
): SliceRangePreview {
  if (!pageCount || pageCount <= 0) {
    return { effectiveFrom: null, effectiveTo: null, sliceCount: 0, warning: null, willSlice: false };
  }

  const fromTrim = fromPageStr.trim();
  const toTrim = toPageStr.trim();
  const fromNum = fromTrim && Number.isInteger(Number(fromTrim)) ? Number(fromTrim) : null;
  const toNum = toTrim && Number.isInteger(Number(toTrim)) ? Number(toTrim) : null;

  // No range specified
  if (fromNum === null && toNum === null) {
    if (pageCount > MAX_SLICED_PAGES) {
      return {
        effectiveFrom: null,
        effectiveTo: null,
        sliceCount: pageCount,
        warning: `Sách có ${pageCount} trang. Hãy nhập "Phạm vi trang" (vd: 6 – 11) để hệ thống cắt đúng bài cần soạn.`,
        willSlice: false,
      };
    }
    return {
      effectiveFrom: 1,
      effectiveTo: pageCount,
      sliceCount: pageCount,
      warning: null,
      willSlice: false,
    };
  }

  const rawStart = fromNum ?? 1;
  const rawEnd = toNum ?? Math.min(pageCount, rawStart + 9);
  if (rawEnd < rawStart) {
    return {
      effectiveFrom: null,
      effectiveTo: null,
      sliceCount: 0,
      warning: 'Lỗi số trang',
      willSlice: false,
    };
  }

  const effStart = rawStart + pageOffset;
  const effEnd = rawEnd + pageOffset;

  if (effStart < 1) {
    return {
      effectiveFrom: effStart,
      effectiveTo: effEnd,
      sliceCount: 0,
      warning: `Sau khi cộng độ lệch (${pageOffset}), trang PDF bắt đầu là ${effStart} (< 1).`,
      willSlice: false,
    };
  }
  if (effStart > pageCount) {
    return {
      effectiveFrom: effStart,
      effectiveTo: effEnd,
      sliceCount: 0,
      warning: `Trang bắt đầu PDF (${effStart}) vượt quá tổng số ${pageCount} trang của tệp.`,
      willSlice: false,
    };
  }

  const clampedEnd = Math.min(effEnd, pageCount);
  const count = clampedEnd - effStart + 1;

  if (count > MAX_SLICED_PAGES) {
    return {
      effectiveFrom: effStart,
      effectiveTo: clampedEnd,
      sliceCount: count,
      warning: `Đang chọn ${count} trang (tối đa ${MAX_SLICED_PAGES} trang mỗi lần tạo). Vui lòng thu hẹp phạm vi trang.`,
      willSlice: true,
    };
  }

  const clampNote =
    effEnd > pageCount
      ? `Tệp chỉ có ${pageCount} trang nên hệ thống tự giới hạn đến trang ${pageCount}.`
      : null;

  return {
    effectiveFrom: effStart,
    effectiveTo: clampedEnd,
    sliceCount: count,
    warning: clampNote,
    willSlice: count < pageCount || effStart > 1 || clampedEnd < pageCount,
  };
}

export async function slicePdfAttachmentToBase64(
  doc: UploadedDocAttachment,
  fromPageStr: string,
  toPageStr: string
): Promise<{
  name: string;
  mimeType: string;
  dataBase64: string;
  slicedLabel: string;
}> {
  if (!doc.rawFile) {
    if (!doc.dataBase64) {
      throw new Error(`Không tìm thấy dữ liệu tệp PDF "${doc.name}".`);
    }
    return {
      name: doc.name,
      mimeType: doc.mimeType,
      dataBase64: doc.dataBase64,
      slicedLabel: doc.name,
    };
  }

  const bytes = await doc.rawFile.arrayBuffer();
  const srcPdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const totalPages = srcPdf.getPageCount();
  const preview = computePdfSlicePreview(totalPages, fromPageStr, toPageStr, doc.pageOffset ?? 0);

  if (preview.effectiveFrom === null || preview.effectiveTo === null) {
    throw new Error(
      preview.warning || `Vui lòng nhập phạm vi trang hợp lệ cho tệp "${doc.name}".`
    );
  }

  if (preview.sliceCount > MAX_SLICED_PAGES) {
    throw new Error(
      `Tệp "${doc.name}" đang cắt ${preview.sliceCount} trang (vượt giới hạn ${MAX_SLICED_PAGES} trang/lần). Vui lòng thu hẹp phạm vi trang.`
    );
  }

  // Send whole file directly when already small and no slicing needed
  if (!preview.willSlice && doc.rawFile.size <= MAX_SLICED_PDF_BYTES) {
    return {
      name: doc.name,
      mimeType: 'application/pdf',
      dataBase64: uint8ToBase64(new Uint8Array(bytes)),
      slicedLabel: `${doc.name} (trọn tệp ${totalPages} trang)`,
    };
  }

  const indices: number[] = [];
  for (let p = preview.effectiveFrom; p <= preview.effectiveTo; p += 1) {
    indices.push(p - 1);
  }

  const outPdf = await PDFDocument.create();
  const copiedPages = await outPdf.copyPages(srcPdf, indices);
  for (const page of copiedPages) {
    outPdf.addPage(page);
  }
  const slicedBytes = await outPdf.save();

  if (slicedBytes.byteLength > MAX_SLICED_PDF_BYTES) {
    throw new Error(
      `Đoạn cắt trang ${preview.effectiveFrom}–${preview.effectiveTo} của "${doc.name}" vẫn nặng hơn 12 MB (${(slicedBytes.byteLength / (1024 * 1024)).toFixed(1)} MB). Hãy cắt ít trang hơn mỗi lần.`
    );
  }

  return {
    name: `${doc.name.replace(/\.pdf$/i, '')}_tr${preview.effectiveFrom}-${preview.effectiveTo}.pdf`,
    mimeType: 'application/pdf',
    dataBase64: uint8ToBase64(slicedBytes),
    slicedLabel: `${doc.name} (đã cắt trang PDF ${preview.effectiveFrom}–${preview.effectiveTo}/${totalPages})`,
  };
}

export async function parseMultiFormatFiles(fileList: FileList | File[]): Promise<ParsedFileBatch> {
  const files = Array.from(fileList);
  const documents: UploadedDocAttachment[] = [];
  const textFiles: UploadedTextAttachment[] = [];
  const images: PastedImageAttachment[] = [];
  const notices: string[] = [];

  for (const file of files) {
    const lowerName = file.name.toLowerCase();

    if (file.type === 'application/pdf' || lowerName.endsWith('.pdf')) {
      if (file.size > MAX_WHOLE_BOOK_FILE_BYTES) {
        notices.push(
          `Tệp PDF "${file.name}" vượt quá 180 MB. Vui lòng dùng tệp nhẹ hơn hoặc tách theo chương.`
        );
        continue;
      }

      let pageCount: number | undefined;
      try {
        const buffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
        pageCount = pdfDoc.getPageCount();
      } catch {
        notices.push(
          `Không đọc được cấu trúc trang của "${file.name}" (có thể PDF bị khóa mật khẩu). Bạn vẫn có thể dán text hoặc ảnh chụp.`
        );
      }

      if (pageCount && pageCount > MAX_SLICED_PAGES) {
        notices.push(
          `Đã nhận cả sách "${file.name}" (${pageCount} trang). Hãy nhập "Phạm vi trang" để hệ thống tự cắt đúng bài học trước khi gửi!`
        );
      }

      documents.push({
        id: createId('doc'),
        name: file.name,
        size: file.size,
        mimeType: 'application/pdf',
        rawFile: file,
        pageCount,
        pageOffset: 0,
      });
    } else if (
      lowerName.endsWith('.docx') ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      try {
        const buffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer: buffer });
        const extracted = result.value.trim();
        if (!extracted) {
          notices.push(
            `Tệp Word "${file.name}" không trích xuất được văn bản (có thể chứa toàn ảnh scan). Hãy dán ảnh chụp trực tiếp.`
          );
          continue;
        }
        textFiles.push({
          id: createId('word'),
          name: file.name,
          size: file.size,
          content: extracted,
          sourceKind: 'word',
        });
      } catch {
        notices.push(
          `Không đọc được tệp Word "${file.name}". Vui lòng chuyển sang .docx mới nhất hoặc copy văn bản dán vào.`
        );
      }
    } else if (lowerName.endsWith('.doc')) {
      notices.push(
        `Tệp "${file.name}" là định dạng .doc cũ. Vui lòng lưu lại thành .docx hoặc PDF để trích xuất tốt nhất.`
      );
    } else if (
      file.type.startsWith('text/') ||
      lowerName.endsWith('.txt') ||
      lowerName.endsWith('.md')
    ) {
      const content = await readFileAsText(file);
      textFiles.push({
        id: createId('txt'),
        name: file.name,
        size: file.size,
        content,
        sourceKind: 'txt',
      });
    } else if (file.type.startsWith('image/')) {
      if (file.size > 8 * 1024 * 1024) {
        notices.push(`Ảnh "${file.name}" lớn hơn 8 MB.`);
        continue;
      }
      const dataBase64 = await readFileAsBase64(file);
      images.push({
        id: createId('img'),
        name: file.name,
        mimeType: file.type,
        dataBase64,
        previewUrl: `data:${file.type};base64,${dataBase64}`,
      });
    } else {
      notices.push(
        `Định dạng "${file.name}" chưa được hỗ trợ. Hỗ trợ: PDF, Word (.docx), ảnh (PNG/JPG/WebP), TXT/MD.`
      );
    }
  }

  return { documents, textFiles, images, notices };
}

export function classifyAndValidateLink(
  rawUrl: string,
  customLabel?: string
): { link?: ReferenceLink; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { error: 'Vui lòng nhập đường dẫn URL.' };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { error: 'Chỉ hỗ trợ đường dẫn bắt đầu bằng http:// hoặc https://.' };
    }
    const host = parsed.hostname.toLowerCase();
    let kind: ReferenceLink['kind'] = 'Link bài giảng';
    if (
      host.includes('drive.google.com') ||
      host.includes('docs.google.com') ||
      host.includes('slides.google.com')
    ) {
      kind = 'Google Drive';
    } else if (
      host.includes('youtube.com') ||
      host.includes('youtu.be') ||
      host.includes('vimeo.com')
    ) {
      kind = 'Video tham khảo';
    }

    return {
      link: {
        id: createId('link'),
        url: parsed.toString(),
        label: customLabel?.trim() || `${kind} (${parsed.hostname})`,
        kind,
      },
    };
  } catch {
    return { error: 'Đường dẫn chưa đúng định dạng URL (vd: https://drive.google.com/...).' };
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function downloadSelfContainedLectureHtml(
  title: string,
  subject: string,
  grade: string,
  slides: Array<{ title: string; subtitle: string; bullets: string[]; sourceTag: string }>,
  quiz: Array<{
    question: string;
    options: string[];
    hint: string;
    level: string;
    sourceTag: string;
  }>
): string {
  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const slideHtml = slides
    .map(
      (s, i) => `
    <section class="card">
      <div class="kicker">Slide ${i + 1} · ${escapeHtml(s.sourceTag)}</div>
      <h2>${escapeHtml(s.title)}</h2>
      <p class="sub">${escapeHtml(s.subtitle)}</p>
      <ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
    </section>`
    )
    .join('\n');

  const quizHtml = quiz
    .map(
      (q, i) => `
    <div class="card">
      <div class="kicker">Câu ${i + 1} · ${escapeHtml(q.level)} · ${escapeHtml(q.sourceTag)}</div>
      <h3>${escapeHtml(q.question)}</h3>
      <ol type="A">${q.options.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ol>
      <details><summary>Xem gợi ý</summary><p>${escapeHtml(q.hint)}</p></details>
    </div>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)} — Bài giảng ${escapeHtml(subject)} ${escapeHtml(grade)}</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f7f8fa;color:#0f172a;max-width:860px;margin:0 auto;padding:32px 20px;line-height:1.6}
  h1{font-size:28px;margin:0 0 6px} .meta{color:#475569;font-size:14px;margin-bottom:24px}
  .card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:20px 24px;margin-bottom:16px}
  .kicker{font-size:12px;color:#0f766e;font-weight:600;margin-bottom:6px}
  h2{font-size:20px;margin:0 0 4px} .sub{color:#475569;margin:0 0 12px}
  h3{font-size:16px;margin:0 0 10px} ul,ol{margin:0 0 10px;padding-left:20px}
  details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:8px 12px;font-size:13.5px}
  summary{cursor:pointer;font-weight:600;color:#0f766e}
</style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">${escapeHtml(subject)} · ${escapeHtml(grade)} · Tài liệu tham khảo phân hệ Học sinh (Công văn 5512)</div>
  ${slideHtml}
  <h2>Bài tập trắc nghiệm luyện tập (có gợi ý)</h2>
  ${quizHtml}
</body>
</html>`;
}
