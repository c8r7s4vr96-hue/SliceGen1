import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FolderTree,
  Loader2,
  Printer,
  Save,
} from 'lucide-react';
import { ArchiveView } from './components/ArchiveView.tsx';
import { DriveSidebar } from './components/DriveSidebar.tsx';
import { DuplicateVersionModal } from './components/DuplicateVersionModal.tsx';
import { ErrorLogView } from './components/ErrorLogView.tsx';
import { HomeIntakePage } from './components/HomeIntakePage.tsx';
import { LessonFormPanel } from './components/LessonFormPanel.tsx';
import { MarkdownLessonViewer } from './components/MarkdownLessonViewer.tsx';
import { MultimediaPackageView } from './components/MultimediaPackageView.tsx';
import { QuickErrorModal } from './components/QuickErrorModal.tsx';
import {
  SAMPLE_FORM_STATE,
  SAMPLE_ILLUSTRATIONS,
  SAMPLE_LESSON_MARKDOWN,
  SAMPLE_LESSON_PACKAGE,
} from './data/sampleData.ts';
import type {
  DriveFolder,
  ErrorLogEntry,
  EssayQuestion,
  LectureSlide,
  LessonFormState,
  LessonPackage,
  LessonSectionDetail,
  PastedImageAttachment,
  QuizQuestion,
  ReferenceLink,
  SavedDocument,
  SavedPackageRecord,
  UploadedDocAttachment,
  UploadedTextAttachment,
} from './types.ts';
import { slicePdfAttachmentToBase64 } from './utils/fileParser.ts';
import { analyzeSourceTags, slugifyFilename, validatePageRange } from './utils/sourceTags.ts';
import {
  buildFullWorkspaceBackup,
  collectDescendantFolderIds,
  createId,
  ensureFolderPath,
  findMatchingDocuments,
  findMatchingPackages,
  getNextFolderLevel,
  loadWorkspaceStore,
  parseFullWorkspaceBackup,
  saveActiveDraft,
  saveDocuments,
  saveErrorLogs,
  saveFolders,
  savePackages,
  triggerFileDownload,
} from './utils/storage.ts';

type ActiveTab = 'home' | 'studio' | 'archive' | 'errors';
type StudioMode = 'student' | 'teacher' | 'lessonplan';

export default function App() {
  const initialStore = useMemo(() => loadWorkspaceStore(), []);
  const seedDoc = initialStore.documents[0] ?? null;
  const initialDraft = initialStore.draft;

  // Landing on the new Home intake page first before viewing results
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [studioMode, setStudioMode] = useState<StudioMode>('student');

  const [folders, setFolders] = useState<DriveFolder[]>(initialStore.folders);
  const [documents, setDocuments] = useState<SavedDocument[]>(initialStore.documents);
  const [packages, setPackages] = useState<SavedPackageRecord[]>(initialStore.packages);
  const [errorLogs, setErrorLogs] = useState<ErrorLogEntry[]>(initialStore.errorLogs);

  const [form, setForm] = useState<LessonFormState>(() => {
    if (initialDraft?.form) {
      return initialDraft.form;
    }
    return seedDoc
      ? {
          subject: seedDoc.subject,
          grade: seedDoc.grade,
          lessonTitle: seedDoc.lessonTitle,
          periods: seedDoc.periods,
          docType: seedDoc.docType,
          fromPage: seedDoc.fromPage,
          toPage: seedDoc.toPage,
          notes: SAMPLE_FORM_STATE.notes,
        }
      : { ...SAMPLE_FORM_STATE };
  });

  const [lessonPackage, setLessonPackage] = useState<LessonPackage>(
    () => initialDraft?.lessonPackage ?? initialStore.packages[0]?.pkg ?? SAMPLE_LESSON_PACKAGE
  );

  const [activeDocId, setActiveDocId] = useState<string | null>(
    initialDraft ? initialDraft.activeDocId : (seedDoc?.id ?? null)
  );
  const [activeVersion, setActiveVersion] = useState<number | null>(
    initialDraft ? initialDraft.activeVersion : (seedDoc?.version ?? null)
  );
  const [markdown, setMarkdown] = useState<string>(
    initialDraft?.markdown ?? seedDoc?.content ?? SAMPLE_LESSON_MARKDOWN
  );
  const [isEditingRaw, setIsEditingRaw] = useState(false);
  const [onlyUnverified, setOnlyUnverified] = useState(false);
  const [unverifiedJumpIdx, setUnverifiedJumpIdx] = useState(0);

  const [docAttachments, setDocAttachments] = useState<UploadedDocAttachment[]>([]);
  const [textAttachments, setTextAttachments] = useState<UploadedTextAttachment[]>([]);
  const [imageAttachments, setImageAttachments] = useState<PastedImageAttachment[]>([]);
  const [referenceLinks, setReferenceLinks] = useState<ReferenceLink[]>([]);

  const [autoAudio, setAutoAudio] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [pageError, setPageError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [duplicateMatches, setDuplicateMatches] = useState<SavedDocument[] | null>(null);
  const [isQuickErrorOpen, setIsQuickErrorOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('preview');

  const previewScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveFolders(folders);
  }, [folders]);

  useEffect(() => {
    saveDocuments(documents);
  }, [documents]);

  useEffect(() => {
    savePackages(packages);
  }, [packages]);

  useEffect(() => {
    saveErrorLogs(errorLogs);
  }, [errorLogs]);

  useEffect(() => {
    saveActiveDraft({
      form,
      markdown,
      activeDocId,
      activeVersion,
      lessonPackage,
      updatedAt: new Date().toISOString(),
    });
  }, [form, markdown, activeDocId, activeVersion, lessonPackage]);

  const showToast = (msg: string) => setToastMessage(msg);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const tagSummary = useMemo(() => analyzeSourceTags(markdown), [markdown]);

  const handleFormChange = (patch: Partial<LessonFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    if (patch.fromPage !== undefined || patch.toPage !== undefined) {
      if (pageError) setPageError(null);
    }
    if (generateError) setGenerateError(null);
  };

  const handleValidatePageRange = (): boolean => {
    const err = validatePageRange(form.fromPage, form.toPage);
    setPageError(err);
    return err === null;
  };

  const requestNarrationAudio = async (script: string, voice: string) => {
    if (!script.trim()) return;
    setIsGeneratingAudio(true);
    setAudioError(null);
    try {
      const res = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: script, voice }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || !data.audioBase64) {
        setAudioError(data.error || 'Chưa tạo được âm thanh thuyết minh lúc này.');
        return;
      }
      setLessonPackage((prev) => ({
        ...prev,
        audioBase64: data.audioBase64,
        audioMimeType: data.mimeType || 'audio/wav',
      }));
      showToast('Đã tạo xong âm thanh thuyết minh tiếng Việt.');
    } catch {
      setAudioError('Không thể kết nối máy chủ tạo âm thanh.');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleOpenSampleResult = () => {
    setForm({ ...SAMPLE_FORM_STATE });
    setLessonPackage({ ...SAMPLE_LESSON_PACKAGE });
    setMarkdown(SAMPLE_LESSON_MARKDOWN);
    setActiveDocId(seedDoc?.id ?? null);
    setActiveVersion(seedDoc?.version ?? 1);
    setIsEditingRaw(false);
    setOnlyUnverified(false);
    setActiveTab('studio');
    setStudioMode('student');
    setMobilePane('preview');
    showToast('Đã mở bài giảng mẫu Hóa học 10 – Kết nối tri thức.');
  };

  const handleLoadSampleInForm = () => {
    setForm({ ...SAMPLE_FORM_STATE });
    setDocAttachments([]);
    setTextAttachments([]);
    setImageAttachments([]);
    setReferenceLinks([]);
    setPageError(null);
    setGenerateError(null);
    setMarkdown(SAMPLE_LESSON_MARKDOWN);
    setLessonPackage({ ...SAMPLE_LESSON_PACKAGE });
    setActiveDocId(null);
    setActiveVersion(null);
    setIsEditingRaw(false);
    setOnlyUnverified(false);
    showToast('Đã nạp dữ liệu mẫu Hóa học 10 - Kết nối tri thức.');
  };

  const handleUpdateDocumentOffset = (id: string, offset: number) => {
    setDocAttachments((prev) => prev.map((d) => (d.id === id ? { ...d, pageOffset: offset } : d)));
  };

  const buildPayloadAsync = async () => {
    const slicedDocs: Array<{ name: string; mimeType: string; dataBase64: string }> = [];
    for (const d of docAttachments) {
      const sliced = await slicePdfAttachmentToBase64(d, form.fromPage, form.toPage);
      slicedDocs.push({
        name: sliced.name,
        mimeType: sliced.mimeType,
        dataBase64: sliced.dataBase64,
      });
    }

    return {
      subject: form.subject,
      grade: form.grade,
      lessonTitle: form.lessonTitle,
      periods: form.periods,
      docType: form.docType,
      fromPage: form.fromPage,
      toPage: form.toPage,
      notes: form.notes,
      links: referenceLinks.map((l) => ({ url: l.url, label: l.label, kind: l.kind })),
      textFiles: textAttachments.map((tf) => ({ name: tf.name, content: tf.content })),
      documents: slicedDocs,
      images: imageAttachments.map((img) => ({
        name: img.name,
        mimeType: img.mimeType,
        dataBase64: img.dataBase64,
      })),
    };
  };

  // Full multimedia CV 5512 package generation triggered from Trang chính
  const handleGeneratePackage = async () => {
    const err = validatePageRange(form.fromPage, form.toPage);
    setPageError(err);
    if (err) return;

    if (!form.subject.trim() || !form.grade.trim() || !form.lessonTitle.trim()) {
      setGenerateError('Vui lòng nhập đầy đủ Môn học, Lớp và Tên bài.');
      return;
    }

    setGenerateError(null);
    setIsGenerating(true);

    try {
      const payloadBody = await buildPayloadAsync();
      const response = await fetch('/api/generate-lesson-package', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBody),
      });

      const payload = (await response.json()) as {
        package?: {
          referenceSummary?: string;
          lessonPlanMarkdown?: string;
          narrationScript?: string;
          detailedSections?: LessonSectionDetail[];
          slides?: LectureSlide[];
          quiz?: QuizQuestion[];
          essayQuestions?: EssayQuestion[];
        };
        error?: string;
      };

      if (!response.ok || !payload.package) {
        setGenerateError(payload.error || 'Không thể tạo bộ bài giảng. Vui lòng thử lại.');
        return;
      }

      const rawPkg = payload.package;
      // Use uploaded images as slide/gallery illustrations, or Chemistry sample visuals when Hóa 10
      const isHoa10 =
        form.subject.toLowerCase().includes('hóa') && form.grade.toLowerCase().includes('10');
      const attachedIlls = imageAttachments.map((img, i) => ({
        id: img.id,
        title: img.name || `Ảnh minh họa ${i + 1}`,
        caption: 'Ảnh minh họa do người dùng gửi kèm tài liệu mẫu.',
        imageUrl: img.previewUrl,
        sourceTag: '[Nguồn người dùng gửi]',
      }));
      const illustrations =
        attachedIlls.length > 0 ? attachedIlls : isHoa10 ? SAMPLE_ILLUSTRATIONS : [];

      const slides: LectureSlide[] = (rawPkg.slides ?? []).map((s, idx) => ({
        ...s,
        imageUrl:
          illustrations.length > 0 ? illustrations[idx % illustrations.length].imageUrl : undefined,
      }));

      const detailedSections: LessonSectionDetail[] = (rawPkg.detailedSections ?? []).map(
        (sec, idx) => {
          const matchedIll =
            illustrations.length > 0 ? illustrations[idx % illustrations.length] : undefined;
          return {
            ...sec,
            imageUrl: matchedIll?.imageUrl,
            imageCaption: matchedIll?.caption,
          };
        }
      );

      const nextPkg: LessonPackage = {
        subject: form.subject.trim(),
        grade: form.grade.trim(),
        lessonTitle: form.lessonTitle.trim(),
        periods: form.periods.trim() || '1',
        fromPage: form.fromPage.trim(),
        toPage: form.toPage.trim(),
        referenceSummary: rawPkg.referenceSummary || '',
        lessonPlanMarkdown: rawPkg.lessonPlanMarkdown || '',
        narrationScript: rawPkg.narrationScript || '',
        detailedSections,
        slides,
        quiz: rawPkg.quiz ?? [],
        essayQuestions: rawPkg.essayQuestions ?? [],
        illustrations,
        audioBase64: null,
        autoAudio,
      };

      setLessonPackage(nextPkg);
      setMarkdown(nextPkg.lessonPlanMarkdown);
      setActiveDocId(null);
      setActiveVersion(null);
      setIsEditingRaw(false);
      setOnlyUnverified(false);
      setActiveTab('studio');
      setStudioMode('student');
      setMobilePane('preview');
      archivePackageRecord(nextPkg, true);

      if (autoAudio && nextPkg.narrationScript) {
        void requestNarrationAudio(nextPkg.narrationScript, selectedVoice);
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Mất kết nối tới máy chủ tạo bài giảng. Vui lòng thử lại.';
      setGenerateError(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  // Single CV 5512 lesson plan regeneration inside the Studio tab
  const handleGenerateLessonPlanOnly = async () => {
    const err = validatePageRange(form.fromPage, form.toPage);
    setPageError(err);
    if (err) return;

    if (!form.subject.trim() || !form.grade.trim() || !form.lessonTitle.trim()) {
      setGenerateError('Vui lòng nhập đầy đủ Môn học, Lớp và Tên bài trước khi tạo giáo án.');
      return;
    }

    setGenerateError(null);
    setIsGenerating(true);
    setIsEditingRaw(false);
    setOnlyUnverified(false);
    setMobilePane('preview');

    try {
      const payloadBody = await buildPayloadAsync();
      const response = await fetch('/api/generate-lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBody),
      });

      const payload = (await response.json()) as { markdown?: string; error?: string };
      if (!response.ok || !payload.markdown) {
        setGenerateError(payload.error || 'Không thể tạo giáo án. Vui lòng thử lại.');
        return;
      }

      setMarkdown(payload.markdown);
      setLessonPackage((prev) => ({ ...prev, lessonPlanMarkdown: payload.markdown || '' }));
      setActiveDocId(null);
      setActiveVersion(null);
      setUnverifiedJumpIdx(0);
      showToast('Đã tạo giáo án mới. Bạn có thể sửa trực tiếp hoặc bấm Lưu.');
      previewScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Mất kết nối tới máy chủ tạo giáo án. Vui lòng thử lại.';
      setGenerateError(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      showToast('Đã sao chép nội dung Markdown.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Trình duyệt không cho phép sao chép tự động.');
    }
  };

  const handleDownloadMarkdown = () => {
    const safeName = slugifyFilename(
      `${form.subject}-${form.grade}-${form.lessonTitle}-${form.docType}`
    );
    const verSuffix = activeVersion ? `-ban-${activeVersion}` : '';
    triggerFileDownload(
      `${safeName || 'giao-an'}${verSuffix}.md`,
      markdown,
      'text/markdown;charset=utf-8'
    );
    showToast('Đã tải xuống tệp Markdown (.md).');
  };

  const handlePrintPdf = () => {
    setIsEditingRaw(false);
    setOnlyUnverified(false);
    window.setTimeout(() => window.print(), 80);
  };

  const persistDocumentAsNewVersion = (versionNumber: number) => {
    const { nextFolders, targetFolderId } = ensureFolderPath(
      folders,
      form.subject,
      form.grade,
      form.lessonTitle,
      form.docType
    );

    const now = new Date().toISOString();
    const newDoc: SavedDocument = {
      id: createId('doc'),
      folderId: targetFolderId,
      subject: form.subject.trim(),
      grade: form.grade.trim(),
      lessonTitle: form.lessonTitle.trim(),
      docType: form.docType,
      periods: form.periods.trim() || '1',
      fromPage: form.fromPage.trim(),
      toPage: form.toPage.trim(),
      version: versionNumber,
      title: `${form.lessonTitle.trim()} — ${form.docType} (Bản ${versionNumber})`,
      content: markdown,
      createdAt: now,
      updatedAt: now,
    };

    setFolders(nextFolders);
    setDocuments((prev) => [newDoc, ...prev]);
    setActiveDocId(newDoc.id);
    setActiveVersion(versionNumber);
    setDuplicateMatches(null);
    showToast(`Đã lưu Bản ${versionNumber} vào ${form.subject} / ${form.grade}.`);
  };

  const handleSaveClick = () => {
    if (!markdown.trim()) {
      showToast('Chưa có nội dung để lưu.');
      return;
    }
    if (!form.subject.trim() || !form.grade.trim() || !form.lessonTitle.trim()) {
      showToast('Vui lòng nhập Môn học, Lớp và Tên bài trước khi lưu.');
      return;
    }

    const matches = findMatchingDocuments(
      documents,
      form.subject,
      form.grade,
      form.lessonTitle,
      form.docType
    );

    if (matches.length > 0) {
      setDuplicateMatches(matches);
      return;
    }

    persistDocumentAsNewVersion(1);
  };

  const handleSelectDocument = (doc: SavedDocument) => {
    setActiveTab('studio');
    setStudioMode('lessonplan');
    setActiveDocId(doc.id);
    setActiveVersion(doc.version);
    setMarkdown(doc.content);
    setIsEditingRaw(false);
    setOnlyUnverified(false);
    setForm((prev) => ({
      ...prev,
      subject: doc.subject,
      grade: doc.grade,
      lessonTitle: doc.lessonTitle,
      periods: doc.periods,
      docType: doc.docType,
      fromPage: doc.fromPage,
      toPage: doc.toPage,
    }));
    setMobilePane('preview');
    previewScrollRef.current?.scrollTo({ top: 0 });
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (activeDocId === docId) {
      setActiveDocId(null);
      setActiveVersion(null);
    }
    showToast('Đã xóa bản lưu.');
  };

  const handleCreateFolder = (parentId: string | null, name: string) => {
    const parent = parentId ? folders.find((f) => f.id === parentId) ?? null : null;
    const newFolder: DriveFolder = {
      id: createId('f'),
      name,
      parentId,
      level: getNextFolderLevel(parent?.level ?? null),
      createdAt: new Date().toISOString(),
    };
    setFolders((prev) => [...prev, newFolder]);
    showToast(`Đã tạo thư mục "${name}".`);
  };

  const handleRenameFolder = (folderId: string, newName: string) => {
    setFolders((prev) => prev.map((f) => (f.id === folderId ? { ...f, name: newName } : f)));
  };

  const handleDeleteFolder = (folderId: string) => {
    const toRemove = collectDescendantFolderIds(folders, folderId);
    setFolders((prev) => prev.filter((f) => !toRemove.has(f.id)));
    setDocuments((prev) => {
      const remaining = prev.filter((d) => !toRemove.has(d.folderId));
      if (activeDocId && !remaining.some((d) => d.id === activeDocId)) {
        setActiveDocId(null);
        setActiveVersion(null);
      }
      return remaining;
    });
    showToast('Đã xóa thư mục.');
  };

  const handleAddErrorLog = (entry: Omit<ErrorLogEntry, 'id' | 'createdAt'>) => {
    const newEntry: ErrorLogEntry = {
      ...entry,
      id: createId('err'),
      createdAt: new Date().toISOString(),
    };
    setErrorLogs((prev) => [newEntry, ...prev]);
    showToast('Đã lưu dòng lỗi vào Sổ ghi lỗi.');
  };

  const handleDeleteErrorLog = (id: string) => {
    setErrorLogs((prev) => prev.filter((e) => e.id !== id));
  };

  const archivePackageRecord = (pkg: LessonPackage, isAuto = false) => {
    const matches = findMatchingPackages(packages, pkg.subject, pkg.grade, pkg.lessonTitle);
    const nextVersion = (matches[0]?.version ?? 0) + 1;
    const record: SavedPackageRecord = {
      id: createId('pkg'),
      subject: pkg.subject.trim() || 'Chưa rõ môn',
      grade: pkg.grade.trim() || 'Chưa rõ lớp',
      lessonTitle: pkg.lessonTitle.trim() || 'Bài giảng chưa đặt tên',
      periods: pkg.periods.trim() || '1',
      fromPage: pkg.fromPage.trim(),
      toPage: pkg.toPage.trim(),
      version: nextVersion,
      title: `${pkg.lessonTitle.trim() || 'Bài giảng'} — Bộ bài giảng đa phương tiện (Bản ${nextVersion})`,
      savedAt: new Date().toISOString(),
      pkg,
    };
    const nextList = [record, ...packages];
    setPackages(nextList);
    const ok = savePackages(nextList);
    if (!ok) {
      showToast(
        'Bộ nhớ trình duyệt sắp đầy. Hãy vào mục Lưu trữ và bấm Xuất sao lưu (.json).'
      );
      return;
    }
    if (isAuto) {
      showToast(`Đã tạo bài giảng và tự động lưu Bản ${nextVersion} vào Lưu trữ.`);
    } else {
      showToast(`Đã lưu "${record.lessonTitle}" (Bản ${nextVersion}) vào Lưu trữ.`);
    }
  };

  const handleOpenArchivedPackage = (rec: SavedPackageRecord) => {
    setLessonPackage({ ...rec.pkg });
    setMarkdown(rec.pkg.lessonPlanMarkdown || '');
    setForm((prev) => ({
      ...prev,
      subject: rec.subject,
      grade: rec.grade,
      lessonTitle: rec.lessonTitle,
      periods: rec.periods,
      fromPage: rec.fromPage,
      toPage: rec.toPage,
    }));
    setActiveDocId(null);
    setActiveVersion(rec.version);
    setIsEditingRaw(false);
    setOnlyUnverified(false);
    setAudioError(null);
    setActiveTab('studio');
    setStudioMode('student');
    setMobilePane('preview');
    showToast(`Đã mở lại "${rec.lessonTitle}" (Bản ${rec.version}).`);
  };

  const handleDeleteArchivedPackage = (id: string) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
    showToast('Đã xóa bộ bài giảng khỏi Lưu trữ.');
  };

  const handleExportWorkspaceBackup = () => {
    const json = buildFullWorkspaceBackup({
      folders,
      documents,
      packages,
      errorLogs,
    });
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `sao-luu-soan-giao-an-${stamp}.json`,
      json,
      'application/json;charset=utf-8'
    );
    showToast('Đã xuất tệp sao lưu toàn bộ kho lưu trữ (.json).');
  };

  const handleImportWorkspaceBackup = (rawJson: string) => {
    const { backup, error } = parseFullWorkspaceBackup(rawJson);
    if (error || !backup) {
      showToast(error || 'Không thể nhập tệp sao lưu.');
      return;
    }

    const mergeById = <T extends { id: string }>(current: T[], incoming: T[]): T[] => {
      const map = new Map<string, T>();
      for (const item of current) map.set(item.id, item);
      for (const item of incoming) map.set(item.id, item);
      return Array.from(map.values());
    };

    const nextFolders = mergeById(folders, backup.folders);
    const nextDocs = mergeById(documents, backup.documents).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    const nextPkgs = mergeById(packages, backup.packages).sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
    );
    const nextLogs = mergeById(errorLogs, backup.errorLogs).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    setFolders(nextFolders);
    setDocuments(nextDocs);
    setPackages(nextPkgs);
    setErrorLogs(nextLogs);
    showToast(
      `Đã khôi phục ${backup.packages.length} bài giảng và ${backup.documents.length} giáo án.`
    );
  };

  const handleJumpNextUnverified = () => {
    if (tagSummary.unverifiedCount === 0) return;
    if (isEditingRaw) setIsEditingRaw(false);
    const targetIdx = unverifiedJumpIdx % tagSummary.unverifiedCount;
    window.setTimeout(() => {
      const el = document.getElementById(`unverified-tag-${targetIdx}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 30);
    setUnverifiedJumpIdx((prev) => (prev + 1) % tagSummary.unverifiedCount);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8fa] text-slate-900">
      {/* Top Bar Contract: 1 row, 3 clean zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('home');
          }}
          className="font-serif text-[19px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Soạn Giáo Án
        </a>

        <nav className="flex items-center gap-4 sm:gap-7 text-[13.5px] font-medium overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'home'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Trang chính
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'studio'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Bài giảng &amp; Giáo án
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('archive')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeTab === 'archive'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Lưu trữ ({packages.length + documents.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('errors')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeTab === 'errors'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Sổ ghi lỗi ({errorLogs.length})
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setIsQuickErrorOpen(true)}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ghi lỗi nhanh
          </button>
        </div>
      </header>

      {activeTab === 'home' ? (
        <HomeIntakePage
          form={form}
          onChangeForm={handleFormChange}
          pageError={pageError}
          onValidatePageRange={handleValidatePageRange}
          documents={docAttachments}
          textFiles={textAttachments}
          images={imageAttachments}
          links={referenceLinks}
          onAddDocuments={(docs) => setDocAttachments((prev) => [...prev, ...docs])}
          onRemoveDocument={(id) => setDocAttachments((prev) => prev.filter((d) => d.id !== id))}
          onUpdateDocumentOffset={handleUpdateDocumentOffset}
          onAddTextFiles={(files) => setTextAttachments((prev) => [...prev, ...files])}
          onRemoveTextFile={(id) => setTextAttachments((prev) => prev.filter((t) => t.id !== id))}
          onAddImages={(imgs) => setImageAttachments((prev) => [...prev, ...imgs])}
          onRemoveImage={(id) => setImageAttachments((prev) => prev.filter((i) => i.id !== id))}
          onAddLink={(link) => setReferenceLinks((prev) => [...prev, link])}
          onRemoveLink={(id) => setReferenceLinks((prev) => prev.filter((l) => l.id !== id))}
          autoAudio={autoAudio}
          onToggleAutoAudio={setAutoAudio}
          onGeneratePackage={handleGeneratePackage}
          isGenerating={isGenerating}
          generateError={generateError}
          onOpenSampleResult={handleOpenSampleResult}
        />
      ) : activeTab === 'archive' ? (
        <ArchiveView
          packages={packages}
          documents={documents}
          onOpenPackage={handleOpenArchivedPackage}
          onDeletePackage={handleDeleteArchivedPackage}
          onOpenDocument={(doc) => {
            handleSelectDocument(doc);
            showToast(`Đã mở lại "${doc.lessonTitle}" (Bản ${doc.version}).`);
          }}
          onDeleteDocument={handleDeleteDocument}
          onExportBackup={handleExportWorkspaceBackup}
          onImportBackup={handleImportWorkspaceBackup}
          onCreateNew={() => setActiveTab('home')}
        />
      ) : activeTab === 'errors' ? (
        <ErrorLogView
          logs={errorLogs}
          onDeleteLog={handleDeleteErrorLog}
          onOpenQuickAdd={() => setIsQuickErrorOpen(true)}
        />
      ) : (
        <div className="flex-1 flex flex-col min-h-0 lg:h-[calc(100vh-56px)]">
          {/* Sub-navigation bar inside Bài giảng & Giáo án: Học sinh / Giáo viên / Giáo án 5512 */}
          <div className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md whitespace-nowrap"
              >
                <FolderTree className="w-3.5 h-3.5" />
                <span>Kho Drive</span>
              </button>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'student', label: 'Phân hệ Học sinh' },
                    { id: 'teacher', label: 'Phân hệ Giáo viên' },
                    { id: 'lessonplan', label: 'Giáo án 5512' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStudioMode(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      studioMode === item.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {studioMode === 'lessonplan' && (
              <div className="lg:hidden flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                <button
                  type="button"
                  onClick={() => setMobilePane('form')}
                  className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap ${
                    mobilePane === 'form' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Nhập liệu
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePane('preview')}
                  className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap ${
                    mobilePane === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Giáo án
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="hidden sm:inline-flex items-center text-xs font-medium text-teal-800 hover:underline whitespace-nowrap cursor-pointer"
            >
              + Gửi tài liệu mẫu khác
            </button>
          </div>

          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Desktop Drive sidebar */}
            <div className="no-print hidden lg:block w-[256px] shrink-0 h-full overflow-hidden">
              <DriveSidebar
                folders={folders}
                documents={documents}
                activeDocId={activeDocId}
                onSelectDocument={handleSelectDocument}
                onDeleteDocument={handleDeleteDocument}
                onCreateFolder={handleCreateFolder}
                onRenameFolder={handleRenameFolder}
                onDeleteFolder={handleDeleteFolder}
              />
            </div>

            {/* Mobile Drive drawer */}
            {mobileDrawerOpen && (
              <div
                className="no-print fixed inset-0 z-40 bg-slate-900/40 lg:hidden flex"
                onClick={() => setMobileDrawerOpen(false)}
              >
                <div className="w-[290px] max-w-[85vw] h-full" onClick={(e) => e.stopPropagation()}>
                  <DriveSidebar
                    folders={folders}
                    documents={documents}
                    activeDocId={activeDocId}
                    onSelectDocument={handleSelectDocument}
                    onDeleteDocument={handleDeleteDocument}
                    onCreateFolder={handleCreateFolder}
                    onRenameFolder={handleRenameFolder}
                    onDeleteFolder={handleDeleteFolder}
                    onCloseMobile={() => setMobileDrawerOpen(false)}
                  />
                </div>
              </div>
            )}

            {studioMode === 'student' || studioMode === 'teacher' ? (
              <div className="print-only-full flex-1 overflow-y-auto bg-[#f7f8fa]">
                <MultimediaPackageView
                  lessonPackage={lessonPackage}
                  audience={studioMode}
                  onSwitchToLessonPlan={() => setStudioMode('lessonplan')}
                  onSavePackage={() => archivePackageRecord(lessonPackage, false)}
                  isGeneratingAudio={isGeneratingAudio}
                  audioError={audioError}
                  selectedVoice={selectedVoice}
                  onChangeVoice={setSelectedVoice}
                  onGenerateAudio={() =>
                    void requestNarrationAudio(lessonPackage.narrationScript, selectedVoice)
                  }
                  onUpdateSlides={(nextSlides) =>
                    setLessonPackage((prev) => ({ ...prev, slides: nextSlides }))
                  }
                  onUpdateNarrationScript={(script) =>
                    setLessonPackage((prev) => ({ ...prev, narrationScript: script }))
                  }
                />
              </div>
            ) : (
              <>
                {/* Lesson form column */}
                <div
                  className={`no-print lg:block lg:w-[356px] xl:w-[376px] shrink-0 h-full overflow-hidden ${
                    mobilePane === 'form' ? 'block w-full' : 'hidden'
                  }`}
                >
                  <LessonFormPanel
                    form={form}
                    onChangeForm={handleFormChange}
                    pageError={pageError}
                    onValidatePageRange={handleValidatePageRange}
                    documents={docAttachments}
                    textFiles={textAttachments}
                    images={imageAttachments}
                    onAddDocuments={(docs) => setDocAttachments((prev) => [...prev, ...docs])}
                    onRemoveDocument={(id) =>
                      setDocAttachments((prev) => prev.filter((d) => d.id !== id))
                    }
                    onUpdateDocumentOffset={handleUpdateDocumentOffset}
                    onAddTextFiles={(files) => setTextAttachments((prev) => [...prev, ...files])}
                    onRemoveTextFile={(id) =>
                      setTextAttachments((prev) => prev.filter((t) => t.id !== id))
                    }
                    onAddImages={(imgs) => setImageAttachments((prev) => [...prev, ...imgs])}
                    onRemoveImage={(id) =>
                      setImageAttachments((prev) => prev.filter((i) => i.id !== id))
                    }
                    onLoadSample={handleLoadSampleInForm}
                    onGenerate={handleGenerateLessonPlanOnly}
                    isGenerating={isGenerating}
                    generateError={generateError}
                  />
                </div>

                {/* Right Document Preview / Direct Editor Stage */}
                <section
                  className={`print-only-full flex-1 flex flex-col min-w-0 h-full ${
                    mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
                  }`}
                >
                  <div className="no-print bg-white border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex items-center gap-1.5 text-xs text-slate-600 truncate">
                      <span className="truncate font-medium text-slate-800">
                        {form.subject || 'Chưa rõ môn'}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span className="truncate">{form.grade || 'Chưa rõ lớp'}</span>
                      <span aria-hidden="true">/</span>
                      <span className="truncate">{form.docType}</span>
                      {activeVersion !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-teal-800 font-medium tabular-nums shrink-0">
                            Bản {activeVersion}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsEditingRaw((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isEditingRaw
                            ? 'bg-teal-50 border-teal-300 text-teal-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isEditingRaw ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Xem bản trình bày</span>
                          </>
                        ) : (
                          <>
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Sửa trực tiếp</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyMarkdown}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-teal-700" />
                            <span>Đã copy</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadMarkdown}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải Markdown</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePrintPdf}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>In PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveClick}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Lưu</span>
                      </button>
                    </div>
                  </div>

                  {/* Compact Source Verification Strip */}
                  <div className="no-print bg-[#fafbfc] border-b border-slate-200/80 px-5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1.5 text-teal-800 tabular-nums">
                        <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{tagSummary.verifiedCount} mục đã gắn nguồn</span>
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 tabular-nums ${
                          tagSummary.unverifiedCount > 0
                            ? 'text-amber-800 font-medium'
                            : 'text-slate-500'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{tagSummary.unverifiedCount} mục chưa rõ nguồn</span>
                      </span>
                    </div>

                    {tagSummary.unverifiedCount > 0 && !isEditingRaw && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setOnlyUnverified((prev) => !prev)}
                          className={`text-xs font-medium hover:underline cursor-pointer whitespace-nowrap ${
                            onlyUnverified ? 'text-amber-900 underline' : 'text-slate-600'
                          }`}
                        >
                          {onlyUnverified ? 'Hiện lại toàn bộ' : 'Làm nổi mục cần kiểm tra'}
                        </button>
                        <button
                          type="button"
                          onClick={handleJumpNextUnverified}
                          className="text-xs font-medium text-amber-800 hover:text-amber-950 hover:underline cursor-pointer whitespace-nowrap"
                        >
                          Nhảy tới mục chưa rõ nguồn
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    ref={previewScrollRef}
                    className="print-only-full flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-7"
                  >
                    {isGenerating ? (
                      <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-lg p-12 text-center">
                        <Loader2 className="w-6 h-6 text-teal-700 animate-spin mx-auto mb-3" />
                        <p className="text-sm font-medium text-slate-900">
                          Đang biên soạn Kế hoạch bài dạy và gắn nhãn nguồn...
                        </p>
                      </div>
                    ) : isEditingRaw ? (
                      <div className="max-w-4xl mx-auto">
                        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                          <span>Chế độ sửa trực tiếp Markdown</span>
                          <button
                            type="button"
                            onClick={() => setIsEditingRaw(false)}
                            className="text-teal-800 font-medium hover:underline"
                          >
                            Hoàn tất sửa
                          </button>
                        </div>
                        <textarea
                          value={markdown}
                          onChange={(e) => setMarkdown(e.target.value)}
                          aria-label="Nội dung giáo án dạng Markdown"
                          className="w-full min-h-[68vh] p-6 bg-white border border-slate-200 rounded-lg font-mono text-[13px] leading-relaxed text-slate-800 focus:border-teal-600 focus:outline-none resize-y"
                        />
                      </div>
                    ) : (
                      <article className="print-only-full max-w-[820px] mx-auto bg-white border border-slate-200/90 rounded-lg px-6 py-8 sm:px-12 sm:py-10 shadow-xs">
                        <MarkdownLessonViewer
                          markdown={markdown}
                          onlyHighlightUnverified={onlyUnverified}
                        />
                      </article>
                    )}
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {duplicateMatches && (
        <DuplicateVersionModal
          existingDocs={duplicateMatches}
          onCreateNewVersion={() =>
            persistDocumentAsNewVersion((duplicateMatches[0]?.version ?? 0) + 1)
          }
          onOpenExisting={(doc) => {
            handleSelectDocument(doc);
            setDuplicateMatches(null);
            showToast(`Đã mở Bản ${doc.version}.`);
          }}
          onCancel={() => setDuplicateMatches(null)}
        />
      )}

      {isQuickErrorOpen && (
        <QuickErrorModal
          defaultLessonTitle={form.lessonTitle}
          onClose={() => setIsQuickErrorOpen(false)}
          onSave={handleAddErrorLog}
        />
      )}

      {/* Toast notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-md shadow-lg">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
