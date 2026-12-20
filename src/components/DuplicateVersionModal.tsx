import { FileClock, FolderPlus, X } from 'lucide-react';
import type { SavedDocument } from '../types.ts';
import { formatShortDateTime } from '../utils/storage.ts';

interface DuplicateVersionModalProps {
  existingDocs: SavedDocument[];
  onCreateNewVersion: () => void;
  onOpenExisting: (doc: SavedDocument) => void;
  onCancel: () => void;
}

export function DuplicateVersionModal({
  existingDocs,
  onCreateNewVersion,
  onOpenExisting,
  onCancel,
}: DuplicateVersionModalProps) {
  const latest = existingDocs[0];
  if (!latest) return null;
  const nextVersion = latest.version + 1;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-slate-900">
            Đã có bản lưu trước đó
          </h3>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onCancel}
            className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-[13px] text-slate-700 leading-relaxed">
            Trong thư mục{' '}
            <span className="font-medium text-slate-900">
              {latest.subject} / {latest.grade} / {latest.lessonTitle} / {latest.docType}
            </span>{' '}
            đã có <span className="font-semibold tabular-nums">{existingDocs.length}</span> bản lưu.
            Bản gần nhất là <span className="font-semibold">Bản {latest.version}</span> (lưu lúc{' '}
            <span className="tabular-nums">{formatShortDateTime(latest.updatedAt)}</span>).
          </p>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={onCreateNewVersion}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Tạo bản mới (Bản thứ {nextVersion})</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenExisting(latest)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md"
            >
              <FileClock className="w-4 h-4" />
              <span>Mở bản cũ (Bản {latest.version})</span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="w-full px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-md"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
