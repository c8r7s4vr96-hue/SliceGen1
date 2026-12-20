import { Download, Plus, Trash2 } from 'lucide-react';
import type { ErrorLogEntry } from '../types.ts';
import {
  exportErrorLogsAsCsv,
  exportErrorLogsAsJson,
  formatShortDateTime,
  triggerFileDownload,
} from '../utils/storage.ts';

interface ErrorLogViewProps {
  logs: ErrorLogEntry[];
  onDeleteLog: (id: string) => void;
  onOpenQuickAdd: () => void;
}

export function ErrorLogView({ logs, onDeleteLog, onOpenQuickAdd }: ErrorLogViewProps) {
  const handleExportJson = () => {
    const json = exportErrorLogsAsJson(logs);
    triggerFileDownload('bao-cao-loi-giao-an.json', json, 'application/json;charset=utf-8');
  };

  const handleExportCsv = () => {
    const csv = exportErrorLogsAsCsv(logs);
    triggerFileDownload('bao-cao-loi-giao-an.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <main className="max-w-6xl mx-auto w-full px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 tracking-tight">
            Sổ ghi lỗi nhanh
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {logs.length} dòng ghi nhận · Lưu tự động trên trình duyệt
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={logs.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-md whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất CSV</span>
          </button>
          <button
            type="button"
            disabled={logs.length === 0}
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-md whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất JSON</span>
          </button>
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm dòng lỗi</span>
          </button>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="mt-12 py-14 text-center bg-white border border-slate-200 rounded-lg">
          <p className="text-sm font-medium text-slate-800">Chưa có dòng lỗi nào được ghi nhận.</p>
          <p className="mt-1 text-xs text-slate-500 mb-5">
            Khi AI lệch nội dung hoặc gắn sai nhãn trang/mục, bấm Ghi lỗi nhanh để tổng hợp báo cáo.
          </p>
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md"
          >
            Ghi lỗi đầu tiên
          </button>
        </div>
      ) : (
        <div className="mt-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="px-4 py-3 whitespace-nowrap">Thời gian</th>
                  <th className="px-4 py-3 whitespace-nowrap">Tên bài</th>
                  <th className="px-4 py-3 whitespace-nowrap">Loại lỗi</th>
                  <th className="px-4 py-3">Mô tả lỗi</th>
                  <th className="px-4 py-3">Cách sửa</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Xóa</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap align-top">
                      {formatShortDateTime(entry.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 align-top">
                      {entry.lessonTitle}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap align-top">
                      {entry.category}
                    </td>
                    <td className="px-4 py-3 text-slate-700 align-top">{entry.issue}</td>
                    <td className="px-4 py-3 text-slate-700 align-top">{entry.fix}</td>
                    <td className="px-4 py-3 text-right align-top">
                      <button
                        type="button"
                        aria-label="Xóa dòng lỗi"
                        onClick={() => onDeleteLog(entry.id)}
                        className="p-1.5 text-slate-400 hover:text-red-700 rounded hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
