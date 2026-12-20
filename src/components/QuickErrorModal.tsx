import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { ErrorLogEntry } from '../types.ts';

interface QuickErrorModalProps {
  defaultLessonTitle: string;
  onClose: () => void;
  onSave: (entry: Omit<ErrorLogEntry, 'id' | 'createdAt'>) => void;
}

const ERROR_CATEGORIES: ErrorLogEntry['category'][] = [
  'Lệch nội dung bài',
  'Sai nhãn trang/mục',
  'Thiếu hoạt động GV/HS',
  'Sai đáp án kiểm tra',
  'Khác',
];

export function QuickErrorModal({
  defaultLessonTitle,
  onClose,
  onSave,
}: QuickErrorModalProps) {
  const [lessonTitle, setLessonTitle] = useState(defaultLessonTitle);
  const [category, setCategory] = useState<ErrorLogEntry['category']>('Sai nhãn trang/mục');
  const [issue, setIssue] = useState('');
  const [fix, setFix] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim() || !issue.trim()) {
      setFormError('Vui lòng nhập Tên bài và nội dung lỗi.');
      return;
    }
    onSave({
      lessonTitle: lessonTitle.trim(),
      category,
      issue: issue.trim(),
      fix: fix.trim() || 'Chưa cập nhật cách sửa',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-[15px] font-semibold text-slate-900">Ghi lỗi nhanh</h3>
            <p className="text-xs text-slate-500">Lưu 1 dòng để tổng hợp báo cáo (xuất JSON/CSV).</p>
          </div>
          <button
            type="button"
            aria-label="Đóng hộp thoại"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="err-lesson" className="block text-xs font-medium text-slate-700 mb-1">
                Tên bài
              </label>
              <input
                id="err-lesson"
                type="text"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="vd: Bài 1: Nhập môn Hóa học"
                className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="err-cat" className="block text-xs font-medium text-slate-700 mb-1">
                Loại lỗi
              </label>
              <select
                id="err-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ErrorLogEntry['category'])}
                className="w-full px-3 py-2 text-[13px] bg-white border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                {ERROR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="err-issue" className="block text-xs font-medium text-slate-700 mb-1">
              Lỗi gì (1 dòng)
            </label>
            <input
              id="err-issue"
              type="text"
              autoFocus
              value={issue}
              onChange={(e) => {
                setIssue(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="vd: Câu 2 gắn nhầm Trang 7 thay vì Trang 8"
              className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="err-fix" className="block text-xs font-medium text-slate-700 mb-1">
              Cách sửa
            </label>
            <input
              id="err-fix"
              type="text"
              value={fix}
              onChange={(e) => setFix(e.target.value)}
              placeholder="vd: Đã sửa nhãn thành [Bài 1 - Mục II - Trang 8]"
              className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          {formError && <p className="text-xs text-red-700">{formError}</p>}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md whitespace-nowrap"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md whitespace-nowrap"
            >
              Lưu dòng lỗi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
