import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  FileText,
  FolderOpen,
  Layers,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { SavedDocument, SavedPackageRecord } from '../types.ts';
import { downloadSelfContainedLectureHtml } from '../utils/fileParser.ts';
import { slugifyFilename } from '../utils/sourceTags.ts';
import { formatShortDateTime, triggerFileDownload } from '../utils/storage.ts';

interface ArchiveViewProps {
  packages: SavedPackageRecord[];
  documents: SavedDocument[];
  onOpenPackage: (rec: SavedPackageRecord) => void;
  onDeletePackage: (id: string) => void;
  onOpenDocument: (doc: SavedDocument) => void;
  onDeleteDocument: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
  onCreateNew: () => void;
}

type ArchiveFilter = 'all' | 'packages' | 'documents';

interface UnifiedArchiveItem {
  kind: 'package' | 'document';
  id: string;
  subject: string;
  grade: string;
  lessonTitle: string;
  periods: string;
  fromPage: string;
  toPage: string;
  version: number;
  typeLabel: string;
  savedAt: string;
  pkgRecord?: SavedPackageRecord;
  docRecord?: SavedDocument;
}

export function ArchiveView({
  packages,
  documents,
  onOpenPackage,
  onDeletePackage,
  onOpenDocument,
  onDeleteDocument,
  onExportBackup,
  onImportBackup,
  onCreateNew,
}: ArchiveViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [filter, setFilter] = useState<ArchiveFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<UnifiedArchiveItem | null>(null);

  const allItems = useMemo<UnifiedArchiveItem[]>(() => {
    const pkgItems: UnifiedArchiveItem[] = packages.map((p) => ({
      kind: 'package',
      id: p.id,
      subject: p.subject,
      grade: p.grade,
      lessonTitle: p.lessonTitle,
      periods: p.periods,
      fromPage: p.fromPage,
      toPage: p.toPage,
      version: p.version,
      typeLabel: 'Bộ bài giảng (HS + GV)',
      savedAt: p.savedAt,
      pkgRecord: p,
    }));
    const docItems: UnifiedArchiveItem[] = documents.map((d) => ({
      kind: 'document',
      id: d.id,
      subject: d.subject,
      grade: d.grade,
      lessonTitle: d.lessonTitle,
      periods: d.periods,
      fromPage: d.fromPage,
      toPage: d.toPage,
      version: d.version,
      typeLabel: d.docType === 'Giáo án' ? 'Giáo án CV 5512' : 'Bài giảng & Bài tập',
      savedAt: d.updatedAt,
      docRecord: d,
    }));
    return [...pkgItems, ...docItems].sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
    );
  }, [packages, documents]);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    for (const item of allItems) {
      if (item.subject.trim()) set.add(item.subject.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (filter === 'packages' && item.kind !== 'package') return false;
      if (filter === 'documents' && item.kind !== 'document') return false;
      if (subjectFilter !== 'ALL' && item.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        item.lessonTitle.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.grade.toLowerCase().includes(q) ||
        item.typeLabel.toLowerCase().includes(q)
      );
    });
  }, [allItems, filter, subjectFilter, searchQuery]);

  const handleDownloadItem = (item: UnifiedArchiveItem) => {
    if (item.kind === 'package' && item.pkgRecord) {
      const p = item.pkgRecord.pkg;
      const html = downloadSelfContainedLectureHtml(
        p.lessonTitle,
        p.subject,
        p.grade,
        p.slides,
        p.quiz
      );
      const slug = slugifyFilename(`${p.subject}-${p.grade}-${p.lessonTitle}`);
      triggerFileDownload(`${slug || 'bai-giang'}-ban-${item.version}.html`, html, 'text/html;charset=utf-8');
    } else if (item.docRecord) {
      const d = item.docRecord;
      const slug = slugifyFilename(`${d.subject}-${d.grade}-${d.lessonTitle}-${d.docType}`);
      triggerFileDownload(`${slug || 'giao-an'}-ban-${d.version}.md`, d.content, 'text/markdown;charset=utf-8');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onImportBackup(text);
    e.target.value = '';
  };

  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-serif text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
            Lưu trữ bài giảng &amp; giáo án
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {packages.length} bộ bài giảng đa phương tiện · {documents.length} bản giáo án CV 5512 ·
            Tự động lưu trên trình duyệt
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImportFile}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Nhập sao lưu (.json)</span>
          </button>
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất sao lưu (.json)</span>
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo bài mới</span>
          </button>
        </div>
      </div>

      {/* Helpful note on keeping backups */}
      <p className="text-xs text-slate-600 bg-white border border-slate-200/90 rounded-lg px-4 py-3 leading-relaxed">
        Mọi bài giảng và giáo án bạn lưu sẽ được giữ nguyên trên trình duyệt này kể cả khi tải lại
        trang hoặc tạo bài mới. Nếu cần đổi máy tính hoặc xóa lịch sử trình duyệt, hãy bấm{' '}
        <span className="font-semibold text-slate-800">Xuất sao lưu (.json)</span> để cất giữ và
        khôi phục lại bất cứ lúc nào.
      </p>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(
              [
                { id: 'all', label: `Tất cả (${allItems.length})` },
                { id: 'packages', label: `Bài giảng (${packages.length})` },
                { id: 'documents', label: `Giáo án (${documents.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {subjects.length > 0 && (
            <select
              aria-label="Lọc theo môn học"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="ALL">Tất cả môn học</option>
              {subjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên bài, môn, lớp..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Archive List Table */}
      {filteredItems.length === 0 ? (
        <div className="py-14 text-center bg-white border border-slate-200 rounded-lg">
          <FolderOpen className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          <p className="text-sm font-medium text-slate-800">
            {allItems.length === 0
              ? 'Kho lưu trữ hiện đang trống.'
              : 'Không tìm thấy bài phù hợp với bộ lọc hiện tại.'}
          </p>
          <p className="mt-1 text-xs text-slate-500 mb-5">
            {allItems.length === 0
              ? 'Hãy tạo bài giảng mới rồi bấm Lưu để mở lại bất cứ lúc nào.'
              : 'Thử xóa từ khóa tìm kiếm hoặc chọn "Tất cả".'}
          </p>
          <button
            type="button"
            onClick={
              allItems.length === 0
                ? onCreateNew
                : () => {
                    setSearchQuery('');
                    setFilter('all');
                    setSubjectFilter('ALL');
                  }
            }
            className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
          >
            {allItems.length === 0 ? 'Tạo bài đầu tiên' : 'Xem toàn bộ lưu trữ'}
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="px-4 py-3">Tên bài &amp; thông tin</th>
                  <th className="px-4 py-3 whitespace-nowrap">Loại tài liệu</th>
                  <th className="px-4 py-3 whitespace-nowrap">Phiên bản</th>
                  <th className="px-4 py-3 whitespace-nowrap">Thời gian lưu</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr
                    key={`${item.kind}-${item.id}`}
                    className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex items-start gap-2.5">
                        {item.kind === 'package' ? (
                          <Layers className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                        ) : (
                          <FileText className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate max-w-md">
                            {item.lessonTitle}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                            {item.subject} · {item.grade} · {item.periods} tiết
                            {item.fromPage || item.toPage
                              ? ` · Trang ${item.fromPage || '?'}–${item.toPage || '?'}`
                              : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap align-middle">
                      {item.typeLabel}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-teal-800 whitespace-nowrap tabular-nums align-middle">
                      Bản {item.version}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap tabular-nums align-middle">
                      {formatShortDateTime(item.savedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap align-middle">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.kind === 'package' && item.pkgRecord) {
                              onOpenPackage(item.pkgRecord);
                            } else if (item.docRecord) {
                              onOpenDocument(item.docRecord);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-md cursor-pointer"
                        >
                          Mở lại
                        </button>
                        <button
                          type="button"
                          title="Tải xuống"
                          onClick={() => handleDownloadItem(item)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 border border-slate-200 hover:bg-slate-100 rounded-md cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Xóa bản lưu"
                          onClick={() => setPendingDelete(item)}
                          className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inline confirm dialog before deleting */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/35 flex items-center justify-center p-4"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
              Xóa mục lưu trữ này?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {pendingDelete.lessonTitle} ({pendingDelete.typeLabel} · Bản {pendingDelete.version})
              sẽ bị xóa khỏi kho lưu trữ trên trình duyệt.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pendingDelete.kind === 'package') onDeletePackage(pendingDelete.id);
                  else onDeleteDocument(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
              >
                Xóa bản lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
