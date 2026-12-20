import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  FileText,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  DocType,
  LessonFormState,
  PastedImageAttachment,
  UploadedDocAttachment,
  UploadedTextAttachment,
} from '../types.ts';
import {
  computePdfSlicePreview,
  formatFileSize,
  parseMultiFormatFiles,
} from '../utils/fileParser.ts';

interface LessonFormPanelProps {
  form: LessonFormState;
  onChangeForm: (patch: Partial<LessonFormState>) => void;
  pageError: string | null;
  onValidatePageRange: () => void;
  documents: UploadedDocAttachment[];
  textFiles: UploadedTextAttachment[];
  images: PastedImageAttachment[];
  onAddDocuments: (docs: UploadedDocAttachment[]) => void;
  onRemoveDocument: (id: string) => void;
  onUpdateDocumentOffset: (id: string, offset: number) => void;
  onAddTextFiles: (files: UploadedTextAttachment[]) => void;
  onRemoveTextFile: (id: string) => void;
  onAddImages: (imgs: PastedImageAttachment[]) => void;
  onRemoveImage: (id: string) => void;
  onLoadSample: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
  generateError: string | null;
}

const SUBJECT_SUGGESTIONS = [
  'Hóa học',
  'Toán học',
  'Ngữ văn',
  'Vật lí',
  'Sinh học',
  'Lịch sử',
  'Địa lí',
  'Tiếng Anh',
  'Tin học',
];

const GRADE_SUGGESTIONS = ['Lớp 10', 'Lớp 11', 'Lớp 12', 'Lớp 9', 'Lớp 8', 'Lớp 7', 'Lớp 6'];

export function LessonFormPanel({
  form,
  onChangeForm,
  pageError,
  onValidatePageRange,
  documents,
  textFiles,
  images,
  onAddDocuments,
  onRemoveDocument,
  onUpdateDocumentOffset,
  onAddTextFiles,
  onRemoveTextFile,
  onAddImages,
  onRemoveImage,
  onLoadSample,
  onGenerate,
  isGenerating,
  generateError,
}: LessonFormPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = async (fileList: FileList | File[]) => {
    setUploadNotice(null);
    const parsed = await parseMultiFormatFiles(fileList);
    if (parsed.documents.length > 0) onAddDocuments(parsed.documents);
    if (parsed.textFiles.length > 0) onAddTextFiles(parsed.textFiles);
    if (parsed.images.length > 0) onAddImages(parsed.images);
    if (parsed.notices.length > 0) setUploadNotice(parsed.notices[0]);
  };

  const handlePasteInNotes = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData.items);
    const imageFiles: File[] = [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) imageFiles.push(f);
      }
    }
    if (imageFiles.length > 0) {
      await processFiles(imageFiles);
      setUploadNotice(`Đã dán ${imageFiles.length} ảnh chụp từ clipboard vào nguồn tài liệu.`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate();
  };

  const totalAttachments = documents.length + textFiles.length + images.length;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col h-full bg-white border-r border-slate-200/90 overflow-y-auto"
    >
      <div className="px-5 pt-4 pb-3 border-b border-slate-200/80 flex items-center justify-between gap-2">
        <h2 className="text-[14px] font-semibold text-slate-900 whitespace-nowrap">
          Thông tin bài dạy
        </h2>
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:text-teal-950 hover:underline whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Nạp mẫu Hóa 10</span>
        </button>
      </div>

      <div className="flex-1 px-5 py-4 space-y-4">
        {/* Document type segmented control */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Loại tài liệu
          </label>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {(['Giáo án', 'Bài giảng & Bài tập'] as DocType[]).map((type) => {
              const active = form.docType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onChangeForm({ docType: type })}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subject & Grade */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="field-subject" className="block text-xs font-medium text-slate-700 mb-1">
              Môn học
            </label>
            <input
              id="field-subject"
              list="subject-list"
              type="text"
              value={form.subject}
              onChange={(e) => onChangeForm({ subject: e.target.value })}
              placeholder="vd: Hóa học"
              className="w-full px-3 py-2 text-[13px] bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
            <datalist id="subject-list">
              {SUBJECT_SUGGESTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="field-grade" className="block text-xs font-medium text-slate-700 mb-1">
              Lớp
            </label>
            <input
              id="field-grade"
              list="grade-list"
              type="text"
              value={form.grade}
              onChange={(e) => onChangeForm({ grade: e.target.value })}
              placeholder="vd: Lớp 10"
              className="w-full px-3 py-2 text-[13px] bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
            <datalist id="grade-list">
              {GRADE_SUGGESTIONS.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Lesson title */}
        <div>
          <label htmlFor="field-title" className="block text-xs font-medium text-slate-700 mb-1">
            Tên bài
          </label>
          <input
            id="field-title"
            type="text"
            value={form.lessonTitle}
            onChange={(e) => onChangeForm({ lessonTitle: e.target.value })}
            placeholder="vd: Bài 1: Nhập môn Hóa học"
            className="w-full px-3 py-2 text-[13px] bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>

        {/* Periods & Free-typing page range */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="field-periods" className="block text-xs font-medium text-slate-700 mb-1">
              Số tiết
            </label>
            <input
              id="field-periods"
              type="text"
              inputMode="numeric"
              value={form.periods}
              onChange={(e) => onChangeForm({ periods: e.target.value })}
              placeholder="2"
              className="w-full px-3 py-2 text-[13px] tabular-nums bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Trang bắt đầu – kết thúc
            </label>
            <div className="flex items-center gap-1.5">
              <input
                aria-label="Trang bắt đầu"
                type="text"
                value={form.fromPage}
                onChange={(e) => onChangeForm({ fromPage: e.target.value })}
                onBlur={onValidatePageRange}
                placeholder="Bắt đầu"
                className={`w-full px-2.5 py-2 text-[13px] tabular-nums bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  pageError ? 'border-red-400 focus:border-red-600' : 'border-slate-200 focus:border-teal-600'
                }`}
              />
              <span className="text-slate-400 text-xs shrink-0">–</span>
              <input
                aria-label="Trang kết thúc"
                type="text"
                value={form.toPage}
                onChange={(e) => onChangeForm({ toPage: e.target.value })}
                onBlur={onValidatePageRange}
                placeholder="Kết thúc"
                className={`w-full px-2.5 py-2 text-[13px] tabular-nums bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  pageError ? 'border-red-400 focus:border-red-600' : 'border-slate-200 focus:border-teal-600'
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

        {/* Source upload zone */}
        <div className="pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-slate-700">
              Nguồn tài liệu (PDF / TXT / Ảnh)
            </label>
            {totalAttachments > 0 && (
              <span className="text-[11px] text-slate-500 tabular-nums">
                {totalAttachments} tệp đính kèm
              </span>
            )}
          </div>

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
                void processFiles(e.dataTransfer.files);
              }
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`px-3 py-3.5 rounded-md border border-dashed text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-teal-600 bg-teal-50/70'
                : 'border-slate-300 bg-slate-50/60 hover:border-teal-500 hover:bg-slate-50'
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
                  void processFiles(e.target.files);
                  e.target.value = '';
                }
              }}
            />
            <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
              <Upload className="w-4 h-4 text-teal-700 shrink-0" />
              <span>Kéo thả hoặc chọn PDF, Word, text, ảnh</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Hoặc dán ảnh chụp (Ctrl+V) trực tiếp vào ô ghi chú bên dưới
            </p>
          </div>

          {/* Attached documents & text files */}
          {(documents.length > 0 || textFiles.length > 0) && (
            <ul className="mt-2 space-y-1.5">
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
                    className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span className="flex-1 min-w-0 truncate text-slate-800" title={doc.name}>
                        {doc.name}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                        {doc.pageCount ? `${doc.pageCount} tr` : formatFileSize(doc.size)}
                      </span>
                      <button
                        type="button"
                        aria-label="Gỡ tệp"
                        onClick={() => onRemoveDocument(doc.id)}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {doc.pageCount && (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-200/70 text-[11px]">
                        <label className="inline-flex items-center gap-1 text-slate-600">
                          <span>Lệch bìa (+):</span>
                          <input
                            type="number"
                            min={-20}
                            max={50}
                            value={doc.pageOffset ?? 0}
                            onChange={(e) =>
                              onUpdateDocumentOffset(doc.id, Number(e.target.value) || 0)
                            }
                            className="w-12 px-1 py-0.5 bg-white border border-slate-300 rounded text-center tabular-nums focus:border-teal-600 focus:outline-none"
                          />
                        </label>
                        <span
                          className={`tabular-nums ${
                            slice.warning ? 'text-amber-800 font-medium' : 'text-teal-800'
                          }`}
                        >
                          {slice.warning
                            ? slice.warning
                            : `Cắt tr.${slice.effectiveFrom}–${slice.effectiveTo}`}
                        </span>
                      </div>
                    )}
                  </li>
                );
              })}
              {textFiles.map((tf) => (
                <li
                  key={tf.id}
                  className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs"
                >
                  <Paperclip className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="flex-1 min-w-0 truncate text-slate-800" title={tf.name}>
                    {tf.name}
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                    {formatFileSize(tf.size)}
                  </span>
                  <button
                    type="button"
                    aria-label="Gỡ tệp"
                    onClick={() => onRemoveTextFile(tf.id)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Pasted screenshot thumbnails */}
          {images.length > 0 && (
            <div className="mt-2 grid grid-cols-3 gap-2">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="group relative rounded-md overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]"
                >
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Xóa ảnh"
                    onClick={() => onRemoveImage(img.id)}
                    className="absolute top-1 right-1 p-1 rounded bg-slate-900/75 text-white hover:bg-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {uploadNotice && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-600">
              <ImageIcon className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span>{uploadNotice}</span>
            </p>
          )}
        </div>

        {/* Quick notes / pasted textbook excerpt */}
        <div>
          <label htmlFor="field-notes" className="block text-xs font-medium text-slate-700 mb-1">
            Ghi chú nhanh / Dán đoạn text SGK
          </label>
          <textarea
            id="field-notes"
            rows={7}
            value={form.notes}
            onChange={(e) => onChangeForm({ notes: e.target.value })}
            onPaste={handlePasteInNotes}
            placeholder="Nếu PDF lỗi font hoặc là ảnh scan, hãy dán đoạn văn bản từ SGK hoặc nhấn Ctrl+V để dán ảnh chụp trang sách vào đây..."
            className="w-full px-3 py-2 text-[12.5px] leading-relaxed bg-white border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none resize-y"
          />
        </div>

        {generateError && (
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{generateError}</span>
          </div>
        )}
      </div>

      {/* Pinned action footer inside the form column */}
      <div className="px-5 py-3.5 border-t border-slate-200/80 bg-slate-50/70">
        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-2.5 px-4 text-[13px] font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/60 rounded-md transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:cursor-wait"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang tạo giáo án...</span>
            </>
          ) : (
            <span>Tạo giáo án</span>
          )}
        </button>
      </div>
    </form>
  );
}
