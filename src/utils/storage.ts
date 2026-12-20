import {
  SEED_DOCUMENTS,
  SEED_ERROR_LOGS,
  SEED_FOLDERS,
  SAMPLE_LESSON_PACKAGE,
} from '../data/sampleData.ts';
import type {
  DocType,
  DriveFolder,
  ErrorLogEntry,
  FolderLevel,
  LessonFormState,
  LessonPackage,
  SavedDocument,
  SavedPackageRecord,
} from '../types.ts';

const STORAGE_KEYS = {
  folders: 'giaoan_nhanh_folders_v1',
  documents: 'giaoan_nhanh_documents_v1',
  errorLogs: 'giaoan_nhanh_error_logs_v1',
  packages: 'giaoan_nhanh_packages_v1',
  draft: 'giaoan_nhanh_draft_v1',
} as const;

export interface ActiveDraft {
  form: LessonFormState;
  markdown: string;
  activeDocId: string | null;
  activeVersion: number | null;
  lessonPackage?: LessonPackage;
  updatedAt: string;
}

export interface WorkspaceStore {
  folders: DriveFolder[];
  documents: SavedDocument[];
  errorLogs: ErrorLogEntry[];
  packages: SavedPackageRecord[];
  draft: ActiveDraft | null;
}

export interface FullWorkspaceBackup {
  app: 'SoanGiaoAnNhanh';
  schemaVersion: 1;
  exportedAt: string;
  folders: DriveFolder[];
  documents: SavedDocument[];
  packages: SavedPackageRecord[];
  errorLogs: ErrorLogEntry[];
}

export const SEED_PACKAGES: SavedPackageRecord[] = [
  {
    id: 'pkg-seed-hoa10-b1-v1',
    subject: 'Hóa học',
    grade: 'Lớp 10',
    lessonTitle: 'Bài 1: Nhập môn Hóa học',
    periods: '2',
    fromPage: '6',
    toPage: '11',
    version: 1,
    title: 'Bài 1: Nhập môn Hóa học — Bộ bài giảng đa phương tiện (Bản 1)',
    savedAt: '2026-12-20T01:30:00.000Z',
    pkg: SAMPLE_LESSON_PACKAGE,
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function stripLargeAudioFromPackage(pkg: LessonPackage): LessonPackage {
  // Keep narrationScript so audio can be regenerated; omit large WAV base64 from localStorage quota
  return {
    ...pkg,
    audioBase64: null,
  };
}

export function loadWorkspaceStore(): WorkspaceStore {
  const hasInitialized = window.localStorage.getItem(STORAGE_KEYS.folders) !== null;
  if (!hasInitialized) {
    saveFolders(SEED_FOLDERS);
    saveDocuments(SEED_DOCUMENTS);
    saveErrorLogs(SEED_ERROR_LOGS);
    savePackages(SEED_PACKAGES);
    return {
      folders: SEED_FOLDERS,
      documents: SEED_DOCUMENTS,
      errorLogs: SEED_ERROR_LOGS,
      packages: SEED_PACKAGES,
      draft: null,
    };
  }

  const loadedDocs = safeReadJson<SavedDocument[]>(STORAGE_KEYS.documents, []).map((doc) => {
    const seedMatch = SEED_DOCUMENTS.find((s) => s.id === doc.id);
    if (seedMatch && doc.updatedAt === seedMatch.updatedAt) {
      return seedMatch;
    }
    return doc;
  });

  const hasPackagesKey = window.localStorage.getItem(STORAGE_KEYS.packages) !== null;
  const loadedPackages = hasPackagesKey
    ? safeReadJson<SavedPackageRecord[]>(STORAGE_KEYS.packages, []).map((rec) => {
        const seedMatch = SEED_PACKAGES.find((s) => s.id === rec.id);
        if (seedMatch && rec.savedAt === seedMatch.savedAt) {
          return seedMatch;
        }
        return rec;
      })
    : SEED_PACKAGES;

  if (!hasPackagesKey) {
    savePackages(SEED_PACKAGES);
  }

  return {
    folders: safeReadJson<DriveFolder[]>(STORAGE_KEYS.folders, []),
    documents: loadedDocs,
    errorLogs: safeReadJson<ErrorLogEntry[]>(STORAGE_KEYS.errorLogs, []),
    packages: loadedPackages,
    draft: safeReadJson<ActiveDraft | null>(STORAGE_KEYS.draft, null),
  };
}

export function saveFolders(folders: DriveFolder[]): void {
  safeWriteJson(STORAGE_KEYS.folders, folders);
}

export function saveDocuments(documents: SavedDocument[]): void {
  safeWriteJson(STORAGE_KEYS.documents, documents);
}

export function saveErrorLogs(errorLogs: ErrorLogEntry[]): void {
  safeWriteJson(STORAGE_KEYS.errorLogs, errorLogs);
}

export function savePackages(packages: SavedPackageRecord[]): boolean {
  const sanitized = packages.map((rec) => ({
    ...rec,
    pkg: stripLargeAudioFromPackage(rec.pkg),
  }));
  return safeWriteJson(STORAGE_KEYS.packages, sanitized);
}

export function saveActiveDraft(draft: ActiveDraft): void {
  const sanitized: ActiveDraft = {
    ...draft,
    lessonPackage: draft.lessonPackage ? stripLargeAudioFromPackage(draft.lessonPackage) : undefined,
  };
  safeWriteJson(STORAGE_KEYS.draft, sanitized);
}

export function buildFullWorkspaceBackup(store: {
  folders: DriveFolder[];
  documents: SavedDocument[];
  packages: SavedPackageRecord[];
  errorLogs: ErrorLogEntry[];
}): string {
  const backup: FullWorkspaceBackup = {
    app: 'SoanGiaoAnNhanh',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    folders: store.folders,
    documents: store.documents,
    packages: store.packages.map((p) => ({
      ...p,
      pkg: stripLargeAudioFromPackage(p.pkg),
    })),
    errorLogs: store.errorLogs,
  };
  return JSON.stringify(backup, null, 2);
}

export function parseFullWorkspaceBackup(rawJson: string): {
  backup?: FullWorkspaceBackup;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<FullWorkspaceBackup>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.folders) ||
      !Array.isArray(parsed.documents)
    ) {
      return { error: 'Tệp sao lưu không đúng định dạng của ứng dụng Soạn Giáo Án.' };
    }
    return {
      backup: {
        app: 'SoanGiaoAnNhanh',
        schemaVersion: 1,
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        folders: parsed.folders,
        documents: parsed.documents,
        packages: Array.isArray(parsed.packages) ? parsed.packages : [],
        errorLogs: Array.isArray(parsed.errorLogs) ? parsed.errorLogs : [],
      },
    };
  } catch {
    return { error: 'Không đọc được tệp JSON sao lưu. Vui lòng chọn đúng tệp đã xuất.' };
  }
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeKey(str: string): string {
  return str.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function getNextFolderLevel(parentLevel: FolderLevel | null): FolderLevel {
  if (parentLevel === null) return 'subject';
  if (parentLevel === 'subject') return 'grade';
  if (parentLevel === 'grade') return 'lesson';
  return 'doctype';
}

export function ensureFolderPath(
  folders: DriveFolder[],
  subject: string,
  grade: string,
  lessonTitle: string,
  docType: DocType
): { nextFolders: DriveFolder[]; targetFolderId: string } {
  const nextFolders = [...folders];
  const now = new Date().toISOString();

  const findOrCreate = (name: string, parentId: string | null, level: FolderLevel): string => {
    const cleanName = name.trim();
    const match = nextFolders.find(
      (f) => f.parentId === parentId && normalizeKey(f.name) === normalizeKey(cleanName)
    );
    if (match) return match.id;
    const newFolder: DriveFolder = {
      id: createId('f'),
      name: cleanName,
      parentId,
      level,
      createdAt: now,
    };
    nextFolders.push(newFolder);
    return newFolder.id;
  };

  const subjectId = findOrCreate(subject, null, 'subject');
  const gradeId = findOrCreate(grade, subjectId, 'grade');
  const lessonId = findOrCreate(lessonTitle, gradeId, 'lesson');
  const targetFolderId = findOrCreate(docType, lessonId, 'doctype');

  return { nextFolders, targetFolderId };
}

export function collectDescendantFolderIds(folders: DriveFolder[], rootId: string): Set<string> {
  const toDelete = new Set<string>([rootId]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const f of folders) {
      if (f.parentId && toDelete.has(f.parentId) && !toDelete.has(f.id)) {
        toDelete.add(f.id);
        expanded = true;
      }
    }
  }
  return toDelete;
}

export function findMatchingDocuments(
  documents: SavedDocument[],
  subject: string,
  grade: string,
  lessonTitle: string,
  docType: DocType
): SavedDocument[] {
  return documents
    .filter(
      (d) =>
        normalizeKey(d.subject) === normalizeKey(subject) &&
        normalizeKey(d.grade) === normalizeKey(grade) &&
        normalizeKey(d.lessonTitle) === normalizeKey(lessonTitle) &&
        d.docType === docType
    )
    .sort((a, b) => b.version - a.version);
}

export function findMatchingPackages(
  packages: SavedPackageRecord[],
  subject: string,
  grade: string,
  lessonTitle: string
): SavedPackageRecord[] {
  return packages
    .filter(
      (p) =>
        normalizeKey(p.subject) === normalizeKey(subject) &&
        normalizeKey(p.grade) === normalizeKey(grade) &&
        normalizeKey(p.lessonTitle) === normalizeKey(lessonTitle)
    )
    .sort((a, b) => b.version - a.version);
}

export function formatShortDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}

export function exportErrorLogsAsJson(logs: ErrorLogEntry[]): string {
  return JSON.stringify(logs, null, 2);
}

export function exportErrorLogsAsCsv(logs: ErrorLogEntry[]): string {
  const header = ['Thoi gian', 'Ten bai', 'Loai loi', 'Mo ta loi', 'Cach sua'];
  const escapeCsv = (val: string) => {
    const safe = val.replace(/"/g, '""');
    const guarded = /^[=+\-@\t\r]/.test(safe) ? `'${safe}` : safe;
    return `"${guarded}"`;
  };
  const rows = logs.map((l) => [
    escapeCsv(formatShortDateTime(l.createdAt)),
    escapeCsv(l.lessonTitle),
    escapeCsv(l.category),
    escapeCsv(l.issue),
    escapeCsv(l.fix),
  ]);
  return '\uFEFF' + [header.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
