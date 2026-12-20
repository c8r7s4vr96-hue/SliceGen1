import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
  Loader2,
  Paperclip,
  Plus,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { HOA10_ASSETS } from '../data/sampleData.ts';
import type {
  LessonFormState,
  PastedImageAttachment,
  ReferenceLink,
  UploadedDocAttachment,
  UploadedTextAttachment,
} from '../types.ts';
import {
  classifyAndValidateLink,
  computePdfSlicePreview,
  formatFileSize,
  parseMultiFormatFiles,
} from '../utils/fileParser.ts';

interface HomeIntakePageProps {
  form: LessonFormState;
  onChangeForm: (patch: Partial<LessonFormState>) => void;
  pageError: string | null;
  onValidatePageRange: () => void;
  documents: UploadedDocAttachment[];
  textFiles: UploadedTextAttachment[];
  images: PastedImageAttachment[];
  links: ReferenceLink[];
  onAddDocuments: (docs: UploadedDocAttachment[]) => void;
  onRemoveDocument: (id: string) => void;
  onUpdateDocumentOffset: (id: string, offset: number) => void;
  onAddTextFiles: (files: UploadedTextAttachment[]) => void;
  onRemoveTextFile: (id: string) => void;
  onAddImages: (imgs: PastedImageAttachment[]) => void;
  onRemoveImage: (id: string) => void;
  onAddLink: (link: ReferenceLink) => void;
  onRemoveLink: (id: string) => void;
  autoAudio: boolean;
  onToggleAutoAudio: (val: boolean) => void;
  onGeneratePackage: () => void;
  isGenerating: boolean;
  generateError: string | null;
  onOpenSampleResult: () => void;
}

export function HomeIntakePage({
  form,
  onChangeForm,
  pageError,
  onValidatePageRange,
  documents,
  textFiles,
  images,
  links,
  onAddDocuments,
  onRemoveDocument,
  onUpdateDocumentOffset,
  onAddTextFiles,
  onRemoveTextFile,
  onAddImages,
  onRemoveImage,
  onAddLink,
  onRemoveLink,
  autoAudio,
  onToggleAutoAudio,
  onGeneratePackage,
  isGenerating,
  generateError,
  onOpenSampleResult,
}: HomeIntakePageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadNotices, setUploadNotices] = useState<string[]>([]);
  const [linkInput, setLinkInput] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleIncomingFiles = async (fileList: FileList | File[]) => {
    const parsed = await parseMultiFormatFiles(fileList);
    if (parsed.documents.length) onAddDocuments(parsed.documents);
    if (parsed.textFiles.length) onAddTextFiles(parsed.textFiles);
    if (parsed.images.length) onAddImages(parsed.images);
    setUploadNotices(parsed.notices);
  };

  const handleAddLink = () => {
    const result = classifyAndValidateLink(linkInput, linkLabel);
    if (result.error || !result.link) {
      setLinkError(result.error || 'Đường dẫn không hợp lệ.');
      return;
    }
    onAddLink(result.link);
    setLinkInput('');
    setLinkLabel('');
    setLinkError(null);
  };

  const handlePasteNotes = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData.items);
    const imgFiles: File[] = [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) imgFiles.push(f);
      }
    }
    if (imgFiles.length > 0) {
      await handleIncomingFiles(imgFiles);
      setUploadNotices([`Đã dán ${imgFiles.length} ảnh chụp màn hình từ clipboard.`]);
    }
  };

  const totalAttachments = documents.length + textFiles.length + images.length + links.length;

  return (
    <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Clean editorial 2-column hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-8 border-b border-slate-200/90">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-medium text-teal-800 mb-2.5">
            Chương trình GDPT 2018 · Chuẩn Công văn 5512/BGDĐT-GDTrH
          </p>
          <h1 className="font-serif text-3xl sm:text-[38px] font-bold text-slate-900 leading-[1.18] tracking-tight text-balance">
            Gửi bài giảng mẫu, nhận trọn bộ bài dạy đa phương tiện
          </h1>
          <p className="mt-3.5 text-[15px] leading-relaxed text-slate-600 max-w-xl">
            Tải lên tệp PDF, Word (.docx), ảnh chụp, văn bản hoặc dán đường dẫn Google Drive để làm
            ví dụ gợi ý. Hệ thống tạo ngay Kế hoạch bài dạy đúng chuẩn, kèm video minh họa, âm thanh
            thuyết minh tự động, ảnh minh họa và bài tập tách riêng phân hệ Học sinh – Giáo viên.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#intake-form"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap"
            >
              <span>Bắt đầu gửi tài liệu</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenSampleResult}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-teal-700" />
              <span>Xem ví dụ mẫu Hóa học 10</span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-slate-400" />
              <span>Video &amp; Slide tải về</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Âm thanh thuyết minh tự động</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
              <span>Học sinh (gợi ý) · Giáo viên (lời giải)</span>
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-56 sm:h-72 lg:h-full min-h-[240px] rounded-xl overflow-hidden border border-slate-200/90 bg-slate-100">
            {heroImgFailed ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-50 to-slate-100 p-6 text-center">
                <span className="font-serif text-lg font-semibold text-teal-900">
                  Kho minh họa bài giảng Hóa học 10
                </span>
              </div>
            ) : (
              <img
                src={HOA10_ASSETS.heroMolecules}
                alt="Minh họa Hóa học 10: dụng cụ thí nghiệm và mô hình phân tử nước"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Main Intake Hub Form */}
      <section id="intake-form" className="mt-8 bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-slate-200/80">
          <div>
            <h2 className="font-serif text-xl font-bold text-slate-900">
              Gửi tài liệu mẫu &amp; Thông tin bài học
            </h2>
            <p className="mt-1 text-[13px] text-slate-600">
              Hỗ trợ PDF, Word (.docx), ảnh chụp, tệp văn bản (.txt/.md), dán chữ trực tiếp và link
              Google Drive / bài giảng.
            </p>
          </div>
          {totalAttachments > 0 && (
            <span className="text-xs text-teal-800 font-medium tabular-nums">
              Đã gắn {totalAttachments} nguồn tham khảo
            </span>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: File dropzone + Link/Drive + Quick text */}
          <div className="lg:col-span-7 space-y-5">
            {/* Multi-format upload dropzone */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                1. Tải tệp bài giảng mẫu
              </label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files?.length) {
                    void handleIncomingFiles(e.dataTransfer.files);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`px-5 py-7 rounded-lg border border-dashed text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-teal-600 bg-teal-50/70'
                    : 'border-slate-300 bg-slate-50/60 hover:border-teal-600 hover:bg-slate-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.md,image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      void handleIncomingFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
                <Upload className="w-6 h-6 text-teal-700 mx-auto mb-2" />
                <p className="text-[13.5px] font-medium text-slate-800">
                  Kéo thả hoặc chọn tệp từ máy tính
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  PDF cả sách (tự cắt theo trang) · Word (.docx) · Ảnh · Văn bản (.txt, .md)
                </p>
              </div>

              {uploadNotices.length > 0 && (
                <div className="mt-2 space-y-1">
                  {uploadNotices.map((msg, i) => (
                    <p key={i} className="text-xs text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-3 py-1.5">
                      {msg}
                    </p>
                  ))}
                </div>
              )}

              {/* Attached files summary list */}
              {(documents.length > 0 || textFiles.length > 0) && (
                <ul className="mt-3 space-y-1.5">
                  {documents.map((doc) => {
                    const slice = computePdfSlicePreview(
                      doc.pageCount,
                      form.fromPage,
                      form.toPage,
                      doc.pageOffset ?? 0
                    );
                    return (
                      <li
                        key={doc.id}
                        className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-teal-700 shrink-0" />
                          <span className="flex-1 min-w-0 truncate font-medium text-slate-800">
                            {doc.name}
                          </span>
                          <span className="text-slate-500 tabular-nums shrink-0">
                            {doc.pageCount ? `${doc.pageCount} trang · ` : 'PDF · '}
                            {formatFileSize(doc.size)}
                          </span>
                          <button
                            type="button"
                            aria-label="Gỡ tệp PDF"
                            onClick={() => onRemoveDocument(doc.id)}
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {doc.pageCount && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70 text-[11.5px]">
                            <label className="inline-flex items-center gap-1.5 text-slate-600">
                              <span>Lệch trang bìa (+):</span>
                              <input
                                type="number"
                                min={-20}
                                max={50}
                                value={doc.pageOffset ?? 0}
                                onChange={(e) =>
                                  onUpdateDocumentOffset(doc.id, Number(e.target.value) || 0)
                                }
                                className="w-14 px-1.5 py-0.5 bg-white border border-slate-300 rounded text-slate-900 tabular-nums text-center focus:border-teal-600 focus:outline-none"
                              />
                            </label>
                            <span
                              className={`tabular-nums ${
                                slice.warning ? 'text-amber-800 font-medium' : 'text-teal-800'
                              }`}
                            >
                              {slice.warning
                                ? slice.warning
                                : `Sẽ gửi trang PDF ${slice.effectiveFrom}–${slice.effectiveTo} (${slice.sliceCount} trang)`}
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                  {textFiles.map((tf) => (
                    <li
                      key={tf.id}
                      className="flex items-center gap-2.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-xs"
                    >
                      <Paperclip className="w-4 h-4 text-teal-700 shrink-0" />
                      <span className="flex-1 min-w-0 truncate font-medium text-slate-800">
                        {tf.name}
                      </span>
                      <span className="text-slate-400 tabular-nums shrink-0">
                        {tf.sourceKind === 'word' ? 'Word' : 'Text'} · {formatFileSize(tf.size)}
                      </span>
                      <button
                        type="button"
                        aria-label="Gỡ tệp văn bản"
                        onClick={() => onRemoveTextFile(tf.id)}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {images.map((img) => (
                    <div
                      key={img.id}
                      className="relative rounded-md overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]"
                    >
                      <img src={img.previewUrl} alt={img.name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        aria-label="Xóa ảnh"
                        onClick={() => onRemoveImage(img.id)}
                        className="absolute top-1 right-1 p-1 rounded bg-slate-900/75 text-white hover:bg-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Link / Google Drive input */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                2. Hoặc thêm đường dẫn Google Drive / Link bài giảng / Video tham khảo
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1 min-w-0">
                  <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={linkInput}
                    onChange={(e) => {
                      setLinkInput(e.target.value);
                      if (linkError) setLinkError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddLink();
                      }
                    }}
                    placeholder="https://drive.google.com/... hoặc link bài giảng"
                    className="w-full pl-9 pr-3 py-2 text-[13px] bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  placeholder="Tên gợi nhớ (tùy chọn)"
                  className="sm:w-44 px-3 py-2 text-[13px] bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddLink}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm link</span>
                </button>
              </div>
              {linkError && <p className="mt-1.5 text-xs text-red-700">{linkError}</p>}
              <p className="mt-1 text-[11px] text-slate-500">
                Nếu tệp trên Google Drive đang đặt riêng tư, hãy tải xuống thành PDF/Word hoặc dán
                nội dung vào ô bên dưới để AI đọc đầy đủ.
              </p>

              {links.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {links.map((l) => (
                    <li
                      key={l.id}
                      className="flex items-center gap-2.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-xs"
                    >
                      <Link2 className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span className="font-medium text-slate-700 shrink-0">{l.kind}:</span>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-w-0 truncate text-teal-800 hover:underline"
                      >
                        {l.label}
                      </a>
                      <button
                        type="button"
                        aria-label="Xóa đường dẫn"
                        onClick={() => onRemoveLink(l.id)}
                        className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Pasted text / notes */}
            <div>
              <label htmlFor="home-notes" className="block text-xs font-semibold text-slate-800 mb-2">
                3. Dán văn bản bài giảng mẫu / Ghi chú SGK (hoặc Ctrl+V dán ảnh chụp)
              </label>
              <textarea
                id="home-notes"
                rows={5}
                value={form.notes}
                onChange={(e) => onChangeForm({ notes: e.target.value })}
                onPaste={handlePasteNotes}
                placeholder="Dán nội dung bài học, yêu cầu cần đạt hoặc ghi chú nhanh từ SGK..."
                className="w-full px-3.5 py-2.5 text-[13px] leading-relaxed bg-white border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none resize-y"
              />
            </div>
          </div>

          {/* Right: Lesson metadata + Auto Audio + Generate CTA */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-slate-800">Thông tin bài dạy cần tạo</h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="home-subject" className="block text-xs font-medium text-slate-700 mb-1">
                    Môn học
                  </label>
                  <input
                    id="home-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => onChangeForm({ subject: e.target.value })}
                    placeholder="vd: Hóa học"
                    className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="home-grade" className="block text-xs font-medium text-slate-700 mb-1">
                    Lớp
                  </label>
                  <input
                    id="home-grade"
                    type="text"
                    value={form.grade}
                    onChange={(e) => onChangeForm({ grade: e.target.value })}
                    placeholder="vd: Lớp 10"
                    className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="home-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Tên bài
                </label>
                <input
                  id="home-title"
                  type="text"
                  value={form.lessonTitle}
                  onChange={(e) => onChangeForm({ lessonTitle: e.target.value })}
                  placeholder="vd: Bài 1: Nhập môn Hóa học"
                  className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="home-periods" className="block text-xs font-medium text-slate-700 mb-1">
                    Số tiết
                  </label>
                  <input
                    id="home-periods"
                    type="text"
                    inputMode="numeric"
                    value={form.periods}
                    onChange={(e) => onChangeForm({ periods: e.target.value })}
                    placeholder="2"
                    className="w-full px-3 py-2 text-[13px] tabular-nums border border-slate-200 rounded-md focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Từ trang bắt đầu đến trang kết thúc
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      aria-label="Trang bắt đầu"
                      type="text"
                      value={form.fromPage}
                      onChange={(e) => onChangeForm({ fromPage: e.target.value })}
                      onBlur={onValidatePageRange}
                      placeholder="Trang bắt đầu"
                      className={`w-full px-2.5 py-2 text-[13px] tabular-nums border rounded-md focus:outline-none ${
                        pageError ? 'border-red-400' : 'border-slate-200 focus:border-teal-600'
                      }`}
                    />
                    <span className="text-slate-400 text-xs">–</span>
                    <input
                      aria-label="Trang kết thúc"
                      type="text"
                      value={form.toPage}
                      onChange={(e) => onChangeForm({ toPage: e.target.value })}
                      onBlur={onValidatePageRange}
                      placeholder="Trang kết thúc"
                      className={`w-full px-2.5 py-2 text-[13px] tabular-nums border rounded-md focus:outline-none ${
                        pageError ? 'border-red-400' : 'border-slate-200 focus:border-teal-600'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {pageError && (
                <div className="flex items-start gap-2 px-3 py-2 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{pageError}</span>
                </div>
              )}

              {/* Auto audio option */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoAudio}
                  onChange={(e) => onToggleAutoAudio(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-teal-700"
                />
                <div>
                  <span className="block text-[13px] font-medium text-slate-900">
                    Tự động tạo âm thanh thuyết minh (Auto)
                  </span>
                  <span className="block text-xs text-slate-500 mt-0.5">
                    Tự chuyển lời giảng thành giọng đọc tiếng Việt gắn liền với video slide bài giảng.
                  </span>
                </div>
              </label>

              {generateError && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{generateError}</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={isGenerating}
                onClick={onGeneratePackage}
                className="w-full py-3 px-4 text-[13.5px] font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/60 rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang tạo bài giảng &amp; âm thanh...</span>
                  </>
                ) : (
                  <>
                    <span>Tạo bài giảng chuẩn CV 5512</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-[11.5px] text-center text-slate-500">
                Kết quả gồm: Kế hoạch bài dạy 5512 · Video minh họa · Âm thanh · Trắc nghiệm có gợi
                ý (Học sinh) · Lời giải chi tiết (Giáo viên)
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
