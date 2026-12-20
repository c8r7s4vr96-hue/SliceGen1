import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { DriveFolder, SavedDocument } from '../types.ts';
import { formatShortDateTime } from '../utils/storage.ts';

interface DriveSidebarProps {
  folders: DriveFolder[];
  documents: SavedDocument[];
  activeDocId: string | null;
  onSelectDocument: (doc: SavedDocument) => void;
  onDeleteDocument: (docId: string) => void;
  onCreateFolder: (parentId: string | null, name: string) => void;
  onRenameFolder: (folderId: string, newName: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onCloseMobile?: () => void;
}

const LEVEL_PLACEHOLDER: Record<string, string> = {
  root: 'Tên môn học (vd: Vật lí)',
  subject: 'Tên lớp (vd: Lớp 11)',
  grade: 'Tên bài học (vd: Bài 2: ...)',
  lesson: 'Loại (Giáo án / Bài giảng & Bài tập)',
};

export function DriveSidebar({
  folders,
  documents,
  activeDocId,
  onSelectDocument,
  onDeleteDocument,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onCloseMobile,
}: DriveSidebarProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(folders.map((f) => f.id))
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [creatingUnder, setCreatingUnder] = useState<string | null | undefined>(undefined);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteFolder, setConfirmDeleteFolder] = useState<DriveFolder | null>(null);
  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState<SavedDocument | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingDocIds = useMemo(() => {
    if (!normalizedQuery) return null;
    const ids = new Set<string>();
    for (const d of documents) {
      if (
        d.title.toLowerCase().includes(normalizedQuery) ||
        d.lessonTitle.toLowerCase().includes(normalizedQuery) ||
        d.subject.toLowerCase().includes(normalizedQuery) ||
        d.grade.toLowerCase().includes(normalizedQuery)
      ) {
        ids.add(d.id);
      }
    }
    return ids;
  }, [documents, normalizedQuery]);

  const visibleFolderIds = useMemo(() => {
    if (!normalizedQuery) return null;
    const visible = new Set<string>();
    const folderMap = new Map(folders.map((f) => [f.id, f]));

    const markAncestors = (fid: string | null) => {
      let current = fid;
      while (current) {
        visible.add(current);
        current = folderMap.get(current)?.parentId ?? null;
      }
    };

    for (const f of folders) {
      if (f.name.toLowerCase().includes(normalizedQuery)) {
        markAncestors(f.id);
      }
    }
    for (const d of documents) {
      if (matchingDocIds?.has(d.id)) {
        markAncestors(d.folderId);
      }
    }
    return visible;
  }, [folders, documents, matchingDocIds, normalizedQuery]);

  const submitCreateFolder = (parentId: string | null) => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    onCreateFolder(parentId, trimmed);
    if (parentId) {
      setExpandedIds((prev) => new Set(prev).add(parentId));
    }
    setNewFolderName('');
    setCreatingUnder(undefined);
  };

  const submitRename = (folderId: string) => {
    const trimmed = renameValue.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    onRenameFolder(folderId, trimmed);
    setRenamingId(null);
  };

  const renderFolderBranch = (parentId: string | null, depth: number) => {
    const children = folders
      .filter((f) => f.parentId === parentId)
      .filter((f) => (visibleFolderIds ? visibleFolderIds.has(f.id) : true))
      .sort((a, b) => a.name.localeCompare(b.name, 'vi'));

    return children.map((folder) => {
      const isExpanded = normalizedQuery ? true : expandedIds.has(folder.id);
      const childDocs = documents
        .filter((d) => d.folderId === folder.id)
        .filter((d) => (matchingDocIds ? matchingDocIds.has(d.id) : true))
        .sort((a, b) => b.version - a.version);
      const hasSubFolders = folders.some((f) => f.parentId === folder.id);
      const isCreatingChild = creatingUnder === folder.id;
      const isRenaming = renamingId === folder.id;
      const canAddSub = folder.level !== 'doctype';

      return (
        <div key={folder.id}>
          <div
            className="group flex items-center gap-1 pr-2 py-1.5 rounded-md hover:bg-slate-200/60 transition-colors cursor-pointer select-none"
            style={{ paddingLeft: `${8 + depth * 12}px` }}
            onClick={() => {
              if (!isRenaming) toggleExpand(folder.id);
            }}
          >
            <button
              type="button"
              aria-label={isExpanded ? 'Thu gọn thư mục' : 'Mở rộng thư mục'}
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(folder.id);
              }}
              className="p-0.5 text-slate-400 hover:text-slate-700 shrink-0"
            >
              {hasSubFolders || childDocs.length > 0 || isCreatingChild ? (
                isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )
              ) : (
                <span className="inline-block w-3.5 h-3.5" />
              )}
            </button>

            {isExpanded ? (
              <FolderOpen className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            ) : (
              <Folder className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            )}

            {isRenaming ? (
              <input
                type="text"
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitRename(folder.id);
                  if (e.key === 'Escape') setRenamingId(null);
                }}
                onBlur={() => submitRename(folder.id)}
                className="flex-1 min-w-0 text-xs bg-white border border-teal-600 rounded px-1.5 py-0.5 text-slate-900"
              />
            ) : (
              <span
                title={folder.name}
                className={`flex-1 min-w-0 truncate text-[13px] ${
                  depth === 0 ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'
                }`}
              >
                {folder.name}
              </span>
            )}

            {!isRenaming && (
              <div
                className="hidden group-hover:flex items-center gap-0.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {canAddSub && (
                  <button
                    type="button"
                    title="Tạo thư mục con"
                    onClick={() => {
                      setExpandedIds((prev) => new Set(prev).add(folder.id));
                      setCreatingUnder(folder.id);
                      setNewFolderName('');
                    }}
                    className="p-1 text-slate-500 hover:text-teal-700 rounded hover:bg-white/80"
                  >
                    <FolderPlus className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  title="Đổi tên thư mục"
                  onClick={() => {
                    setRenamingId(folder.id);
                    setRenameValue(folder.name);
                  }}
                  className="p-1 text-slate-500 hover:text-slate-900 rounded hover:bg-white/80"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  title="Xóa thư mục"
                  onClick={() => setConfirmDeleteFolder(folder)}
                  className="p-1 text-slate-500 hover:text-red-700 rounded hover:bg-white/80"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {isExpanded && (
            <div>
              {isCreatingChild && (
                <div
                  className="flex items-center gap-1 pr-2 py-1"
                  style={{ paddingLeft: `${26 + depth * 12}px` }}
                >
                  <input
                    type="text"
                    autoFocus
                    placeholder={LEVEL_PLACEHOLDER[folder.level] || 'Tên thư mục mới'}
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitCreateFolder(folder.id);
                      if (e.key === 'Escape') {
                        setCreatingUnder(undefined);
                        setNewFolderName('');
                      }
                    }}
                    className="flex-1 min-w-0 text-xs bg-white border border-teal-600 rounded px-2 py-1 text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => submitCreateFolder(folder.id)}
                    className="text-xs px-2 py-1 bg-teal-700 text-white rounded hover:bg-teal-800 whitespace-nowrap shrink-0"
                  >
                    Thêm
                  </button>
                </div>
              )}

              {renderFolderBranch(folder.id, depth + 1)}

              {childDocs.map((doc) => {
                const isActive = doc.id === activeDocId;
                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      onSelectDocument(doc);
                      onCloseMobile?.();
                    }}
                    className={`group flex items-start gap-2 pr-2 py-1.5 rounded-md cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-teal-950'
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                    style={{ paddingLeft: `${24 + depth * 12}px` }}
                  >
                    <FileText
                      className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                        isActive ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-xs truncate ${
                          isActive ? 'font-semibold text-teal-900' : 'font-medium text-slate-800'
                        }`}
                        title={doc.title}
                      >
                        Bản {doc.version} · {doc.docType}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums truncate">
                        {formatShortDateTime(doc.updatedAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      title="Xóa bản lưu"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteDoc(doc);
                      }}
                      className="hidden group-hover:flex p-1 text-slate-400 hover:text-red-700 rounded hover:bg-white/80 shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <aside className="flex flex-col h-full bg-[#f4f6f8] border-r border-slate-200/90">
      <div className="px-4 pt-4 pb-3 border-b border-slate-200/80">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-[13px] font-semibold text-slate-900 whitespace-nowrap">
            Kho lưu trữ Drive
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setCreatingUnder(null);
                setNewFolderName('');
              }}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-teal-800 hover:bg-teal-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              title="Thêm thư mục Môn học"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Môn mới</span>
            </button>
            {onCloseMobile && (
              <button
                type="button"
                aria-label="Đóng thanh thư mục"
                onClick={onCloseMobile}
                className="lg:hidden p-1 text-slate-500 hover:text-slate-900 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm môn, lớp, tên bài..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          Cấu trúc: Môn / Lớp / Bài / Loại
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-0.5">
        {creatingUnder === null && (
          <div className="flex items-center gap-1 px-2 pb-2">
            <input
              type="text"
              autoFocus
              placeholder={LEVEL_PLACEHOLDER.root}
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitCreateFolder(null);
                if (e.key === 'Escape') {
                  setCreatingUnder(undefined);
                  setNewFolderName('');
                }
              }}
              className="flex-1 min-w-0 text-xs bg-white border border-teal-600 rounded px-2 py-1 text-slate-900"
            />
            <button
              type="button"
              onClick={() => submitCreateFolder(null)}
              className="text-xs px-2 py-1 bg-teal-700 text-white rounded hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              Thêm
            </button>
          </div>
        )}

        {folders.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs text-slate-500 mb-3">
              Chưa có thư mục nào. Tạo thư mục môn học hoặc bấm Lưu để tự động tạo cây thư mục.
            </p>
            <button
              type="button"
              onClick={() => {
                setCreatingUnder(null);
                setNewFolderName('');
              }}
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              + Tạo thư mục đầu tiên
            </button>
          </div>
        ) : (
          renderFolderBranch(null, 0)
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-slate-200/80 text-[11px] text-slate-500 tabular-nums flex items-center justify-between">
        <span>{folders.length} thư mục</span>
        <span aria-hidden="true">·</span>
        <span>{documents.length} bản lưu</span>
      </div>

      {/* Inline confirm dialog for deleting a folder */}
      {confirmDeleteFolder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/35 flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteFolder(null)}
        >
          <div
            className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
              Xóa thư mục “{confirmDeleteFolder.name}”?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Toàn bộ thư mục con và bản lưu giáo án nằm trong thư mục này sẽ bị xóa khỏi bộ nhớ trình duyệt.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteFolder(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md whitespace-nowrap"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteFolder(confirmDeleteFolder.id);
                  setConfirmDeleteFolder(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md whitespace-nowrap"
              >
                Xóa thư mục
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline confirm dialog for deleting a saved document */}
      {confirmDeleteDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/35 flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteDoc(null)}
        >
          <div
            className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
              Xóa bản lưu này?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {confirmDeleteDoc.title} sẽ bị xóa khỏi thư mục lưu trữ.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteDoc(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md whitespace-nowrap"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteDocument(confirmDeleteDoc.id);
                  setConfirmDeleteDoc(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md whitespace-nowrap"
              >
                Xóa bản lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
