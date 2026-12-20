export type DocType = 'Giáo án' | 'Bài giảng & Bài tập';

export type FolderLevel = 'subject' | 'grade' | 'lesson' | 'doctype';

export interface DriveFolder {
  id: string;
  name: string;
  parentId: string | null;
  level: FolderLevel;
  createdAt: string;
}

export interface SavedDocument {
  id: string;
  folderId: string;
  subject: string;
  grade: string;
  lessonTitle: string;
  docType: DocType;
  periods: string;
  fromPage: string;
  toPage: string;
  version: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ErrorLogEntry {
  id: string;
  lessonTitle: string;
  category:
    | 'Lệch nội dung bài'
    | 'Sai nhãn trang/mục'
    | 'Thiếu hoạt động GV/HS'
    | 'Sai đáp án kiểm tra'
    | 'Khác';
  issue: string;
  fix: string;
  createdAt: string;
}

export interface UploadedDocAttachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  rawFile?: File;
  pageCount?: number;
  pageOffset?: number;
  dataBase64?: string;
}

export interface UploadedTextAttachment {
  id: string;
  name: string;
  size: number;
  content: string;
  sourceKind?: 'txt' | 'word';
}

export interface PastedImageAttachment {
  id: string;
  name: string;
  mimeType: string;
  dataBase64: string;
  previewUrl: string;
}

export interface ReferenceLink {
  id: string;
  url: string;
  label: string;
  kind: 'Google Drive' | 'Link bài giảng' | 'Video tham khảo';
}

export interface LessonFormState {
  subject: string;
  grade: string;
  lessonTitle: string;
  periods: string;
  docType: DocType;
  fromPage: string;
  toPage: string;
  notes: string;
}

export interface LectureSlide {
  title: string;
  subtitle: string;
  bullets: string[];
  narration: string;
  visualCaption: string;
  sourceTag: string;
  imageUrl?: string;
}

export interface QuizQuestion {
  id: string;
  level: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  teacherExplanation: string;
  commonMistake: string;
  sourceTag: string;
}

export interface EssayQuestion {
  question: string;
  hint: string;
  sampleAnswer: string;
  gradingRubric: string;
  sourceTag: string;
}

export interface LessonIllustration {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  sourceTag: string;
}

export interface LessonStepDetail {
  label: string;
  title: string;
  description: string;
  example: string;
  sourceTag: string;
}

export interface LessonSectionDetail {
  id: string;
  heading: string;
  subtitle: string;
  intro: string;
  imageUrl?: string;
  imageCaption?: string;
  sourceTag: string;
  steps: LessonStepDetail[];
}

export interface LessonPackage {
  subject: string;
  grade: string;
  lessonTitle: string;
  periods: string;
  fromPage: string;
  toPage: string;
  referenceSummary: string;
  lessonPlanMarkdown: string;
  narrationScript: string;
  detailedSections?: LessonSectionDetail[];
  slides: LectureSlide[];
  quiz: QuizQuestion[];
  essayQuestions: EssayQuestion[];
  illustrations: LessonIllustration[];
  audioBase64?: string | null;
  audioMimeType?: string;
  autoAudio?: boolean;
}

export interface SavedPackageRecord {
  id: string;
  subject: string;
  grade: string;
  lessonTitle: string;
  periods: string;
  fromPage: string;
  toPage: string;
  version: number;
  title: string;
  savedAt: string;
  pkg: LessonPackage;
}

