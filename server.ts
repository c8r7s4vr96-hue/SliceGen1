import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_DOC_MIMES = new Set(['application/pdf']);
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_TTS_VOICES = new Set(['Kore', 'Puck', 'Zephyr', 'Charon', 'Fenrir']);
const MAX_UPLOAD_BASE64_CHARS = 16 * 1024 * 1024; // ~12MB raw file
const MAX_IMAGES = 6;
const MAX_DOCS = 2;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini 3.8 TTS audio generation
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface UploadedAttachment {
  name: string;
  mimeType: string;
  dataBase64: string;
}

interface ReferenceLinkInput {
  url: string;
  label?: string;
  kind?: string;
}

interface GenerateRequestBody {
  subject?: string;
  grade?: string;
  lessonTitle?: string;
  periods?: string;
  docType?: string;
  fromPage?: string;
  toPage?: string;
  notes?: string;
  links?: ReferenceLinkInput[];
  textFiles?: Array<{ name: string; content: string }>;
  documents?: UploadedAttachment[];
  images?: UploadedAttachment[];
}

function parsePageNumber(raw: string | undefined): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0) return null;
  return num;
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeSafeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString().slice(0, 500);
  } catch {
    return null;
  }
}

function buildLessonPlanSystemInstruction(docType: string): string {
  const isSlideAndExercises = docType === 'Bài giảng & Bài tập';

  if (isSlideAndExercises) {
    return [
      'Bạn là giáo viên THPT/THCS dày dạn kinh nghiệm tại Việt Nam, am hiểu chương trình GDPT 2018 (đặc biệt bộ sách Kết nối tri thức với cuộc sống).',
      'Nhiệm vụ: Soạn tài liệu **BÀI GIẢNG & BÀI TẬP** bằng tiếng Việt chuẩn mực, bám sát NGUỒN TÀI LIỆU được cung cấp (PDF, Word, văn bản, ảnh chụp màn hình hoặc ghi chú).',
      'Cấu trúc Markdown bắt buộc:',
      '1. Tiêu đề tài liệu rõ ràng (Môn, Lớp, Tên bài, Số tiết, Phạm vi trang).',
      '2. ## I. Dàn ý slide bài giảng (chia theo từng slide: Tiêu đề slide, Nội dung trọng tâm, Gợi ý hình ảnh/câu hỏi tương tác).',
      '3. ## II. Hệ thống ví dụ minh họa (kèm lời giải chi tiết).',
      '4. ## III. Phiếu bài tập luyện tập (câu hỏi trắc nghiệm và tự luận phân mức độ Nhận biết – Thông hiểu – Vận dụng).',
      '5. ## IV. Đáp án và hướng dẫn chấm ngắn gọn.',
      '',
      'QUY TẮC KIỂM TRA NGUỒN KIẾN THỨC (BẮT BUỘC):',
      '- MỌI mục kiến thức trọng tâm, ví dụ, và câu hỏi bài tập PHẢI gắn nhãn nguồn theo ĐÚNG định dạng: `[Bài X - Mục Y - Trang Z]`.',
      '- Nếu một ý kiến thức, số liệu, ví dụ hoặc câu hỏi KHÔNG xuất hiện trực tiếp hoặc không đủ căn cứ trong nguồn tài liệu người dùng cung cấp, BẮT BUỘC ghi: `[Chưa rõ nguồn - cần kiểm tra]`.',
      '- Không bọc toàn bộ câu trả lời trong code block ```markdown.',
    ].join('\n');
  }

  return [
    'Bạn là giáo viên THPT/THCS dày dạn kinh nghiệm tại Việt Nam, chuyên soạn Kế hoạch bài dạy theo chuẩn Công văn 5512/BGDĐT-GDTrH (phong cách trình bày rõ ràng, khoa học như giáo án Hóa 10 Kết nối tri thức tại tailieugiaovien.edu.vn, áp dụng cho mọi môn học và lớp học).',
    'Nhiệm vụ: Tạo **KẾ HOẠCH BÀI DẠY** hoàn chỉnh bằng tiếng Việt từ thông tin bài học và NGUỒN TÀI LIỆU được cung cấp (PDF, Word, văn bản trích xuất, ảnh chụp, link tham khảo hoặc ghi chú nhanh).',
    '',
    'CẤU TRÚC MARKDOWN BẮT BUỘC:',
    '# KẾ HOẠCH BÀI DẠY',
    '(Ghi ngắn gọn Môn học, Lớp, Tên bài, Thời lượng / Số tiết, Phạm vi trang)',
    '',
    '## I. MỤC TIÊU',
    '### 1. Kiến thức',
    '### 2. Năng lực',
    '- Năng lực chung',
    '- Năng lực đặc thù của môn học',
    '### 3. Phẩm chất',
    '',
    '## II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU',
    '- Giáo viên',
    '- Học sinh',
    '',
    '## III. TIẾN TRÌNH DẠY HỌC',
    'Phải có đủ 4 hoạt động chuẩn:',
    '### Hoạt động 1: Khởi động (Mở đầu)',
    '### Hoạt động 2: Hình thành kiến thức mới',
    '(Chia nhỏ thành Hoạt động 2.1, 2.2... tương ứng từng mục kiến thức trong nguồn)',
    '### Hoạt động 3: Luyện tập',
    '### Hoạt động 4: Vận dụng',
    'Mỗi hoạt động cần nêu rõ: **a) Mục tiêu**, **b) Nội dung**, **c) Sản phẩm**, **d) Tổ chức thực hiện** trình bày dạng bảng Markdown 2 cột: `| Hoạt động của GV | Hoạt động của HS |` (Chuyển giao nhiệm vụ, Thực hiện nhiệm vụ, Báo cáo thảo luận, Kết luận nhận định).',
    '',
    '## IV. KIỂM TRA, ĐÁNH GIÁ',
    '- Đưa ra câu hỏi/bài tập ngắn (trắc nghiệm + tự luận ngắn) sát với phạm vi bài học.',
    '- Kèm **Đáp án và hướng dẫn chấm** rõ ràng.',
    '',
    'QUY TẮC TRÌNH BÀY CHI TIẾT (BẮT BUỘC):',
    '- TUYỆT ĐỐI KHÔNG tóm tắt qua loa hoặc gộp các bước lại với nhau (không viết gộp "Bước 1–2" hay "(1)...(2)...(3)..." trên cùng một dòng).',
    '- Mọi quy trình, thí nghiệm, phương pháp hoặc giải bài tập PHẢI tách riêng rõ ràng từng **Bước 1**, **Bước 2**, **Bước 3**, **Bước 4**… mỗi bước ghi rõ: tên bước, giải thích cụ thể làm gì và ít nhất 1 ví dụ minh họa.',
    '',
    'QUY TẮC KIỂM TRA KIẾN THỨC & GẮN NHÃN NGUỒN (BẮT BUỘC):',
    '- MỌI mục kiến thức, ví dụ minh họa, nội dung chốt kiến thức/sản phẩm, và TỪNG câu hỏi kiểm tra đánh giá PHẢI kết thúc bằng nhãn nguồn: `[Bài X - Mục Y - Trang Z]` hoặc `[Chưa rõ nguồn - cần kiểm tra]` nếu không có căn cứ trực tiếp trong nguồn.',
    '- Xuất thẳng nội dung Markdown sạch, KHÔNG bọc trong khối ```markdown ... ```.',
  ].join('\n');
}

function buildPackageSystemInstruction(): string {
  return [
    'Bạn là chuyên gia thiết kế bài giảng số GDPT 2018 tại Việt Nam (chuẩn Công văn 5512/BGDĐT-GDTrH).',
    'Từ tệp/văn bản/ảnh/link bài giảng mẫu mà người dùng gửi (coi đó là ví dụ minh họa tham khảo), hãy tạo một BỘ BÀI GIẢNG ĐA PHƯƠNG TIỆN CHI TIẾT gồm:',
    '1. `lessonPlanMarkdown`: Kế hoạch bài dạy đầy đủ theo Công văn 5512/BGDĐT-GDTrH (I. Mục tiêu, II. Thiết bị dạy học & học liệu, III. Tiến trình dạy học đủ 4 hoạt động kèm bảng `| Hoạt động của GV | Hoạt động của HS |`, IV. Kiểm tra đánh giá + đáp án). Trong mỗi hoạt động, phải tách riêng rõ ràng từng Bước 1, Bước 2, Bước 3, Bước 4… kèm giải thích và ví dụ cụ thể (KHÔNG viết tắt hay gộp bước). Mọi kiến thức/ví dụ/câu hỏi PHẢI gắn nhãn `[Bài X - Mục Y - Trang Z]` hoặc `[Chưa rõ nguồn - cần kiểm tra]`.',
    '2. `detailedSections`: 3 đến 4 mục kiến thức chính bám sát SGK/tài liệu. Mỗi mục có `id`, `heading`, `subtitle`, `intro`, `sourceTag`, và mảng `steps` (mỗi phần tử là MỘT nội dung hoặc MỘT bước riêng biệt: `label` vd "Bước 1" hoặc "Nội dung 1", `title`, `description` giải thích cụ thể không tóm tắt cụt ngủn, `example` ví dụ thực tế rõ ràng, `sourceTag`). TUYỆT ĐỐI KHÔNG gộp Bước 1 và Bước 2 vào chung 1 phần tử.',
    '3. `slides`: 6 đến 8 slide tách riêng cho từng mục/từng bước để dựng video bài giảng minh họa (mỗi bước quan trọng có 1 slide riêng, không nhồi 4 bước vào 1 slide; gồm `title`, `subtitle`, `bullets`, `narration`, `visualCaption`, `sourceTag`).',
    '4. `narrationScript`: Đoạn lời thuyết minh tổng hợp rõ ràng (~120-180 từ tiếng Việt tự nhiên, nhắc rõ từng Bước 1, Bước 2, Bước 3...) để tự động chuyển thành âm thanh bài giảng.',
    '5. `quiz`: 4 đến 5 câu hỏi trắc nghiệm khách quan (có `level`: "Nhận biết" | "Thông hiểu" | "Vận dụng", `question`, 4 `options` ngắn gọn không kèm tiền tố A./B./C./D., `correctIndex` từ 0 đến 3, `hint` gợi ý ngắn cho **Phân hệ Học sinh**, `teacherExplanation` lời giải chi tiết như sách giáo viên cho **Phân hệ Giáo viên**, `commonMistake` lỗi HS thường mắc, `sourceTag`).',
    '6. `essayQuestions`: 2 câu tự luận/vận dụng ngắn (có `question`, `hint`, `sampleAnswer` tách rõ từng bước/ý, `gradingRubric`, `sourceTag`).',
    '7. `referenceSummary`: 1-2 câu tóm tắt cách ứng dụng đã kế thừa/gợi ý từ tài liệu mẫu của người dùng.',
    'QUY TẮC: Không bịa số trang ngoài nguồn; nếu không có căn cứ trực tiếp trong nguồn thì ghi `[Chưa rõ nguồn - cần kiểm tra]`. Trả về JSON đúng schema.',
  ].join('\n');
}

function buildSourceContentBlocks(body: GenerateRequestBody): {
  error?: string;
  contentBlocks: Array<
    | { type: 'text'; text: string }
    | { type: 'document'; mime_type: string; data: string }
    | { type: 'image'; mime_type: string; data: string }
  >;
} {
  const subject = cleanText(body.subject, 100);
  const grade = cleanText(body.grade, 50);
  const lessonTitle = cleanText(body.lessonTitle, 200);
  const periods = cleanText(body.periods, 40) || '1';
  const docType = body.docType === 'Bài giảng & Bài tập' ? 'Bài giảng & Bài tập' : 'Giáo án';
  const fromPageRaw = cleanText(body.fromPage, 30);
  const toPageRaw = cleanText(body.toPage, 30);
  const notes = cleanText(body.notes, 45000);

  const textFiles = Array.isArray(body.textFiles) ? body.textFiles.slice(0, 6) : [];
  const documents = Array.isArray(body.documents) ? body.documents.slice(0, MAX_DOCS) : [];
  const images = Array.isArray(body.images) ? body.images.slice(0, MAX_IMAGES) : [];
  const links = Array.isArray(body.links) ? body.links.slice(0, 8) : [];

  const pageRangeLabel =
    fromPageRaw && toPageRaw
      ? `từ trang ${fromPageRaw} đến trang ${toPageRaw}`
      : fromPageRaw
        ? `từ trang ${fromPageRaw}`
        : toPageRaw
          ? `đến trang ${toPageRaw}`
          : 'không giới hạn trang cụ thể';

  const promptParts: string[] = [
    `Thông tin bài học cần biên soạn (${docType}):`,
    `- Môn học: ${subject}`,
    `- Lớp: ${grade}`,
    `- Tên bài: ${lessonTitle}`,
    `- Số tiết: ${periods}`,
    `- Phạm vi trang: ${pageRangeLabel}`,
    '',
  ];

  const validLinks = links
    .map((l) => {
      const safeUrl = sanitizeSafeHttpUrl(l?.url);
      if (!safeUrl) return null;
      return {
        url: safeUrl,
        label: cleanText(l?.label, 120) || safeUrl,
        kind: cleanText(l?.kind, 40) || 'Link tham khảo',
      };
    })
    .filter((x): x is { url: string; label: string; kind: string } => x !== null);

  if (validLinks.length > 0) {
    promptParts.push('### ĐƯỜNG DẪN / GOOGLE DRIVE THAM KHẢO:');
    for (const l of validLinks) {
      promptParts.push(`- [${l.kind}] ${l.label}: ${l.url}`);
    }
    promptParts.push(
      '(Lưu ý: Chỉ tham chiếu thông tin tên/mô tả link nếu không có nội dung trích xuất kèm theo; các ý chưa rõ nguồn phải ghi `[Chưa rõ nguồn - cần kiểm tra]`.)'
    );
    promptParts.push('');
  }

  if (notes) {
    promptParts.push('### NỘI DUNG VĂN BẢN / GHI CHÚ BÀI GIẢNG MẪU:');
    promptParts.push(notes);
    promptParts.push('');
  }

  for (const tf of textFiles) {
    const tfName = cleanText(tf?.name, 120) || 'tai-lieu.txt';
    const tfContent = cleanText(tf?.content, 45000);
    if (tfContent) {
      promptParts.push(`### TỆP VĂN BẢN / WORD ĐÍNH KÈM (${tfName}):`);
      promptParts.push(tfContent);
      promptParts.push('');
    }
  }

  const hasDirectSource =
    Boolean(notes) ||
    textFiles.some((tf) => Boolean(cleanText(tf?.content, 100))) ||
    documents.length > 0 ||
    images.length > 0;

  if (!hasDirectSource) {
    promptParts.push(
      'LƯU Ý QUAN TRỌNG: Chưa có nội dung tệp PDF/Word/text/ảnh trực tiếp. Hãy xây dựng đầy đủ cấu trúc chuẩn Công văn 5512 nhưng gắn nhãn `[Chưa rõ nguồn - cần kiểm tra]` cho các mục kiến thức, ví dụ và câu hỏi cần giáo viên đối chiếu lại SGK.'
    );
  } else {
    promptParts.push(
      'Hãy dùng tài liệu/ảnh/văn bản đính kèm làm ví dụ minh họa và nguồn kiến thức chính, tạo bài giảng theo CT mới GDPT 2018 đúng quy định Công văn 5512/BGDĐT-GDTrH. Gắn nhãn `[Bài X - Mục Y - Trang Z]` hoặc `[Chưa rõ nguồn - cần kiểm tra]` cho từng ý kiến thức, ví dụ và câu hỏi.'
    );
  }

  const contentBlocks: Array<
    | { type: 'text'; text: string }
    | { type: 'document'; mime_type: string; data: string }
    | { type: 'image'; mime_type: string; data: string }
  > = [];

  for (const doc of documents) {
    if (!doc || !ALLOWED_DOC_MIMES.has(doc.mimeType)) continue;
    const cleanData = typeof doc.dataBase64 === 'string' ? doc.dataBase64.trim() : '';
    if (!cleanData || cleanData.length > MAX_UPLOAD_BASE64_CHARS) {
      return {
        error: `Tệp PDF "${cleanText(doc.name, 80)}" vượt quá giới hạn dung lượng (~12MB).`,
        contentBlocks: [],
      };
    }
    contentBlocks.push({
      type: 'document',
      mime_type: doc.mimeType,
      data: cleanData,
    });
  }

  for (const img of images) {
    if (!img || !ALLOWED_IMAGE_MIMES.has(img.mimeType)) continue;
    const cleanData = typeof img.dataBase64 === 'string' ? img.dataBase64.trim() : '';
    if (!cleanData || cleanData.length > MAX_UPLOAD_BASE64_CHARS) {
      return {
        error: `Ảnh "${cleanText(img.name, 80)}" vượt quá giới hạn dung lượng.`,
        contentBlocks: [],
      };
    }
    contentBlocks.push({
      type: 'image',
      mime_type: img.mimeType,
      data: cleanData,
    });
  }

  contentBlocks.push({
    type: 'text',
    text: promptParts.join('\n'),
  });

  return { contentBlocks };
}

function formatApiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string } | undefined;
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : String(err);
  const statusCode = typeof anyErr?.status === 'number' ? anyErr.status : 500;

  if (
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    statusCode === 403
  ) {
    return {
      status: 403,
      message:
        'Khóa Gemini API chưa hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra mục Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || statusCode === 429) {
    return {
      status: 429,
      message:
        'Đã chạm giới hạn lượt gọi Gemini API (429). Vui lòng thử lại sau ít phút hoặc kiểm tra quota trong Settings > Secrets.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || statusCode === 404) {
    return {
      status: 404,
      message: 'Không tìm thấy mô hình AI yêu cầu. Vui lòng thử lại.',
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: `Không thể xử lý yêu cầu lúc này: ${rawMessage.slice(0, 240)}`,
  };
}

function validateBaseInputs(body: GenerateRequestBody): string | null {
  const subject = cleanText(body.subject, 100);
  const grade = cleanText(body.grade, 50);
  const lessonTitle = cleanText(body.lessonTitle, 200);
  if (!subject || !grade || !lessonTitle) {
    return 'Vui lòng nhập đầy đủ Môn học, Lớp và Tên bài.';
  }
  const fromNum = parsePageNumber(cleanText(body.fromPage, 30));
  const toNum = parsePageNumber(cleanText(body.toPage, 30));
  if (fromNum !== null && toNum !== null && toNum < fromNum) {
    return 'Lỗi số trang';
  }
  return null;
}

const LESSON_PACKAGE_SCHEMA = {
  type: 'object',
  properties: {
    referenceSummary: { type: 'string' },
    lessonPlanMarkdown: { type: 'string' },
    narrationScript: { type: 'string' },
    detailedSections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          heading: { type: 'string' },
          subtitle: { type: 'string' },
          intro: { type: 'string' },
          sourceTag: { type: 'string' },
          steps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                example: { type: 'string' },
                sourceTag: { type: 'string' },
              },
              required: ['label', 'title', 'description', 'example', 'sourceTag'],
            },
          },
        },
        required: ['id', 'heading', 'subtitle', 'intro', 'sourceTag', 'steps'],
      },
    },
    slides: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          subtitle: { type: 'string' },
          bullets: { type: 'array', items: { type: 'string' } },
          narration: { type: 'string' },
          visualCaption: { type: 'string' },
          sourceTag: { type: 'string' },
        },
        required: ['title', 'subtitle', 'bullets', 'narration', 'visualCaption', 'sourceTag'],
      },
    },
    quiz: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          level: { type: 'string' },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          hint: { type: 'string' },
          teacherExplanation: { type: 'string' },
          commonMistake: { type: 'string' },
          sourceTag: { type: 'string' },
        },
        required: [
          'id',
          'level',
          'question',
          'options',
          'correctIndex',
          'hint',
          'teacherExplanation',
          'commonMistake',
          'sourceTag',
        ],
      },
    },
    essayQuestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          hint: { type: 'string' },
          sampleAnswer: { type: 'string' },
          gradingRubric: { type: 'string' },
          sourceTag: { type: 'string' },
        },
        required: ['question', 'hint', 'sampleAnswer', 'gradingRubric', 'sourceTag'],
      },
    },
  },
  required: [
    'referenceSummary',
    'lessonPlanMarkdown',
    'narrationScript',
    'detailedSections',
    'slides',
    'quiz',
    'essayQuestions',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-lesson-plan', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      const body = (req.body || {}) as GenerateRequestBody;
      const inputErr = validateBaseInputs(body);
      if (inputErr) {
        res.status(400).json({ error: inputErr });
        return;
      }

      const docType = body.docType === 'Bài giảng & Bài tập' ? 'Bài giảng & Bài tập' : 'Giáo án';
      const built = buildSourceContentBlocks(body);
      if (built.error) {
        res.status(400).json({ error: built.error });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: built.contentBlocks,
        system_instruction: buildLessonPlanSystemInstruction(docType),
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const output = (interaction.output_text ?? '').trim();
      if (!output) {
        res.status(502).json({
          error: 'AI không trả về nội dung văn bản. Vui lòng thử lại hoặc dán thêm đoạn text nguồn.',
        });
        return;
      }

      res.json({
        markdown: output.replace(/^```(?:markdown|md)?\s*/i, '').replace(/\s*```$/, '').trim(),
        modelUsed: 'gemini-helium',
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/generate-lesson-package', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      const body = (req.body || {}) as GenerateRequestBody;
      const inputErr = validateBaseInputs(body);
      if (inputErr) {
        res.status(400).json({ error: inputErr });
        return;
      }

      const built = buildSourceContentBlocks(body);
      if (built.error) {
        res.status(400).json({ error: built.error });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: built.contentBlocks,
        system_instruction: buildPackageSystemInstruction(),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: LESSON_PACKAGE_SCHEMA,
        },
        store: false,
      });

      const rawJson = (interaction.output_text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({
          error: 'AI không trả về bộ bài giảng. Vui lòng thử lại.',
        });
        return;
      }

      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      res.json({
        package: parsed,
        modelUsed: 'gemini-helium',
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/generate-audio', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      const body = (req.body || {}) as { text?: string; voice?: string };
      const text = cleanText(body.text, 2500);
      const voice = ALLOWED_TTS_VOICES.has(String(body.voice || ''))
        ? String(body.voice)
        : 'Kore';

      if (!text) {
        res.status(400).json({ error: 'Thiếu nội dung thuyết minh để tạo âm thanh.' });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Giáo viên Việt Nam giảng bài rõ ràng, ấm áp, tốc độ vừa phải',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'Không tạo được âm thanh thuyết minh lúc này. Vui lòng thử lại.',
        });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        voice,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Soạn Giáo Án Nhanh server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
