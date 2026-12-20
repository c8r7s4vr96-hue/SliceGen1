import { useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Download,
  HelpCircle,
  Lightbulb,
  Printer,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import type { LectureSlide, LessonIllustration, LessonPackage } from '../types.ts';
import { downloadSelfContainedLectureHtml } from '../utils/fileParser.ts';
import { slugifyFilename } from '../utils/sourceTags.ts';
import { triggerFileDownload } from '../utils/storage.ts';
import { LectureVideoPlayer } from './LectureVideoPlayer.tsx';

interface MultimediaPackageViewProps {
  lessonPackage: LessonPackage;
  audience: 'student' | 'teacher';
  onSwitchToLessonPlan: () => void;
  onSavePackage: () => void;
  isGeneratingAudio: boolean;
  audioError: string | null;
  selectedVoice: string;
  onChangeVoice: (voice: string) => void;
  onGenerateAudio: () => void;
  onUpdateSlides?: (nextSlides: LectureSlide[]) => void;
  onUpdateNarrationScript?: (script: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function MultimediaPackageView({
  lessonPackage,
  audience,
  onSwitchToLessonPlan,
  onSavePackage,
  isGeneratingAudio,
  audioError,
  selectedVoice,
  onChangeVoice,
  onGenerateAudio,
  onUpdateSlides,
  onUpdateNarrationScript,
}: MultimediaPackageViewProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedEssayHints, setRevealedEssayHints] = useState<Record<number, boolean>>({});
  const [quizChecked, setQuizChecked] = useState(false);
  const [zoomedIllustration, setZoomedIllustration] = useState<LessonIllustration | null>(null);

  const toggleHint = (id: string) => {
    setRevealedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectOption = (qId: string, optionIdx: number) => {
    if (quizChecked) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const correctCount = lessonPackage.quiz.reduce(
    (sum, q) => sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizChecked(false);
  };

  const handleDownloadLectureHtml = () => {
    const html = downloadSelfContainedLectureHtml(
      lessonPackage.lessonTitle,
      lessonPackage.subject,
      lessonPackage.grade,
      lessonPackage.slides,
      lessonPackage.quiz
    );
    const slug = slugifyFilename(
      `${lessonPackage.subject}-${lessonPackage.grade}-${lessonPackage.lessonTitle}`
    );
    triggerFileDownload(`${slug || 'bai-giang'}-hoc-sinh.html`, html, 'text/html;charset=utf-8');
  };

  return (
    <div className="print-only-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
      {/* Header summary */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-teal-800 mb-1">
            {audience === 'student'
              ? 'Phân hệ Học sinh · Tài liệu tham khảo & tự học'
              : 'Phân hệ Giáo viên · Lời giải & hướng dẫn như Sách giáo viên'}
          </p>
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight text-balance">
            {lessonPackage.lessonTitle}
          </h1>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {lessonPackage.subject} · {lessonPackage.grade} · {lessonPackage.periods} tiết
            {lessonPackage.fromPage || lessonPackage.toPage
              ? ` · Trang ${lessonPackage.fromPage || '?'}–${lessonPackage.toPage || '?'}`
              : ''}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadLectureHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải bài giảng (.html)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In PDF</span>
          </button>
          <button
            type="button"
            onClick={onSavePackage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu vào Lưu trữ</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToLessonPlan}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md whitespace-nowrap cursor-pointer"
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>Mở Giáo án 5512</span>
          </button>
        </div>
      </div>

      {/* Reference origin summary */}
      {lessonPackage.referenceSummary && (
        <p className="text-[13.5px] text-slate-700 leading-relaxed bg-white border border-slate-200/90 rounded-lg px-5 py-3.5">
          {lessonPackage.referenceSummary}
        </p>
      )}

      {audience === 'student' ? (
        <>
          {/* 1. Video minh họa + Âm thanh tự động */}
          <section className="no-print space-y-3">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              1. Video minh họa &amp; Âm thanh bài giảng
            </h2>
            <LectureVideoPlayer
              lessonTitle={lessonPackage.lessonTitle}
              slides={lessonPackage.slides}
              availableIllustrations={lessonPackage.illustrations}
              narrationScript={lessonPackage.narrationScript}
              audioBase64={lessonPackage.audioBase64}
              audioMimeType={lessonPackage.audioMimeType}
              isGeneratingAudio={isGeneratingAudio}
              audioError={audioError}
              selectedVoice={selectedVoice}
              onChangeVoice={onChangeVoice}
              onGenerateAudio={onGenerateAudio}
              onUpdateSlides={onUpdateSlides}
              onUpdateNarrationScript={onUpdateNarrationScript}
            />
          </section>

          {/* 2. Nội dung bài giảng chi tiết gắn trực tiếp ảnh minh họa và tách rõ từng bước */}
          {lessonPackage.detailedSections && lessonPackage.detailedSections.length > 0 && (
            <section className="space-y-6">
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  2. Nội dung bài giảng chi tiết (tách rõ từng mục &amp; từng bước)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Ảnh minh họa được gắn ngay trong từng mục tương ứng; mỗi nội dung và mỗi bước đều
                  trình bày tách riêng kèm ví dụ cụ thể.
                </p>
              </div>

              <div className="space-y-6">
                {lessonPackage.detailedSections.map((section) => (
                  <article
                    key={section.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                        <h3 className="font-serif text-lg font-bold text-teal-900">
                          {section.heading}
                        </h3>
                        <span className="font-mono text-[11px] text-teal-800">
                          {section.sourceTag}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-500">{section.subtitle}</p>
                      <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-700">
                        {section.intro}
                      </p>
                    </div>

                    {/* Inline illustration tied directly to this section */}
                    {section.imageUrl && (
                      <figure className="bg-slate-50 border-b border-slate-200/80">
                        <button
                          type="button"
                          onClick={() =>
                            setZoomedIllustration({
                              id: section.id,
                              title: section.heading,
                              caption: section.imageCaption || section.subtitle,
                              imageUrl: section.imageUrl!,
                              sourceTag: section.sourceTag,
                            })
                          }
                          className="block w-full overflow-hidden cursor-zoom-in"
                        >
                          <img
                            src={section.imageUrl}
                            alt={section.imageCaption || section.heading}
                            referrerPolicy="no-referrer"
                            className="w-full max-h-[360px] object-cover block hover:scale-[1.01] transition-transform duration-200"
                          />
                        </button>
                        {section.imageCaption && (
                          <figcaption className="px-5 sm:px-6 py-2.5 text-xs text-slate-600 bg-white border-t border-slate-100">
                            {section.imageCaption}
                          </figcaption>
                        )}
                      </figure>
                    )}

                    {/* Individual, non-merged steps / concepts */}
                    <div className="divide-y divide-slate-100">
                      {section.steps.map((step, sIdx) => (
                        <div key={sIdx} className="px-5 sm:px-6 py-4 space-y-1.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-[14.5px] font-semibold text-slate-900">
                              <span className="text-teal-800">{step.label}: </span>
                              {step.title}
                            </h4>
                            <span className="font-mono text-[11px] text-slate-500">
                              {step.sourceTag}
                            </span>
                          </div>
                          <p className="text-[13.5px] leading-relaxed text-slate-700">
                            {step.description}
                          </p>
                          {step.example && (
                            <p className="text-[13px] leading-relaxed text-slate-700 bg-slate-50 border border-slate-200/80 rounded-md px-3.5 py-2">
                              <span className="font-semibold text-slate-900">Ví dụ cụ thể: </span>
                              {step.example}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Fallback gallery only when an AI-generated lesson has illustrations without detailedSections */}
          {(!lessonPackage.detailedSections || lessonPackage.detailedSections.length === 0) &&
            lessonPackage.illustrations.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  2. Ảnh minh họa bài giảng
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {lessonPackage.illustrations.map((ill) => (
                    <figure
                      key={ill.id}
                      className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setZoomedIllustration(ill)}
                        className="block w-full aspect-[4/3] bg-slate-100 overflow-hidden cursor-zoom-in"
                      >
                        <img
                          src={ill.imageUrl}
                          alt={ill.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                        />
                      </button>
                      <figcaption className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h3 className="text-[13px] font-semibold text-slate-900">{ill.title}</h3>
                          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                            {ill.caption}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-teal-800">{ill.sourceTag}</span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

          {/* 3. Bài tập trắc nghiệm có gợi ý */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  3. Bài tập trắc nghiệm luyện tập (có gợi ý)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Chọn đáp án hoặc bấm &ldquo;Xem gợi ý&rdquo; trước khi kiểm tra kết quả.
                </p>
              </div>
              {quizChecked && (
                <div className="text-sm font-semibold text-teal-900 tabular-nums">
                  Kết quả: {correctCount} / {lessonPackage.quiz.length} câu đúng
                </div>
              )}
            </div>

            <div className="space-y-4">
              {lessonPackage.quiz.map((q, idx) => {
                const picked = selectedAnswers[q.id];
                const isRight = quizChecked && picked === q.correctIndex;
                const isWrong = quizChecked && picked !== undefined && picked !== q.correctIndex;
                const hintOpen = Boolean(revealedHints[q.id]);

                return (
                  <div key={q.id} className="bg-white border border-slate-200 rounded-lg p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-slate-500">
                        Câu {idx + 1} · {q.level}
                      </span>
                      <span className="font-mono text-[11px] text-teal-800">{q.sourceTag}</span>
                    </div>
                    <h3 className="text-[14.5px] font-semibold text-slate-900 mb-3">
                      {q.question}
                    </h3>

                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = picked === oIdx;
                        const showCorrectStyle = quizChecked && oIdx === q.correctIndex;
                        const showWrongStyle = quizChecked && isSelected && oIdx !== q.correctIndex;

                        let styleCls =
                          'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                        if (showCorrectStyle) {
                          styleCls = 'border-teal-500 bg-teal-50 text-teal-950 font-medium';
                        } else if (showWrongStyle) {
                          styleCls = 'border-red-400 bg-red-50 text-red-900';
                        } else if (isSelected) {
                          styleCls = 'border-teal-600 bg-teal-50/60 text-slate-900 font-medium';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => handleSelectOption(q.id, oIdx)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-md border text-[13.5px] transition-colors flex items-start gap-2.5 cursor-pointer ${styleCls}`}
                          >
                            <span className="font-semibold shrink-0">
                              {OPTION_LETTERS[oIdx] ?? oIdx + 1}.
                            </span>
                            <span className="flex-1">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleHint(q.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:underline cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{hintOpen ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
                      </button>

                      {quizChecked && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isRight
                              ? 'text-teal-800'
                              : isWrong
                                ? 'text-red-700'
                                : 'text-amber-800'
                          }`}
                        >
                          {isRight ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Chính xác</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>
                                {isWrong ? 'Chưa đúng — xem lại gợi ý' : 'Chưa chọn đáp án'}
                              </span>
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    {hintOpen && (
                      <div className="mt-2.5 px-3.5 py-2.5 rounded-md bg-amber-50/70 border border-amber-200/80 text-xs text-amber-950 leading-relaxed">
                        <span className="font-semibold">Gợi ý: </span>
                        {q.hint}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="no-print flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setQuizChecked(true)}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
              >
                Kiểm tra kết quả
              </button>
              {quizChecked && (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Làm lại</span>
                </button>
              )}
              <span className="text-xs text-slate-500">
                Lời giải chi tiết và lưu ý lỗi sai được đặt ở mục <strong>Phân hệ Giáo viên</strong>.
              </span>
            </div>
          </section>

          {/* 4. Câu hỏi tự luận vận dụng */}
          {lessonPackage.essayQuestions.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                4. Câu hỏi vận dụng tự học
              </h2>
              <div className="space-y-3">
                {lessonPackage.essayQuestions.map((eq, i) => {
                  const open = Boolean(revealedEssayHints[i]);
                  return (
                    <div key={i} className="bg-white border border-slate-200 rounded-lg p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                        <span className="text-xs font-medium text-slate-500">Bài {i + 1}</span>
                        <span className="font-mono text-[11px] text-teal-800">{eq.sourceTag}</span>
                      </div>
                      <p className="text-[14px] font-medium text-slate-900 mb-2.5">{eq.question}</p>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedEssayHints((prev) => ({ ...prev, [i]: !prev[i] }))
                        }
                        className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:underline cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>{open ? 'Ẩn gợi ý làm bài' : 'Xem gợi ý làm bài'}</span>
                      </button>
                      {open && (
                        <p className="mt-2 px-3.5 py-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                          <span className="font-semibold">Gợi ý: </span>
                          {eq.hint}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      ) : (
        /* Phân hệ Giáo viên — Lời giải như Sách giáo viên */
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              1. Đáp án &amp; Lời giải chi tiết trắc nghiệm (Sách giáo viên)
            </h2>
            <div className="space-y-4">
              {lessonPackage.quiz.map((q, idx) => (
                <article key={q.id} className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-teal-800">
                      Câu {idx + 1} · {q.level} · Đáp án đúng:{' '}
                      {OPTION_LETTERS[q.correctIndex] ?? q.correctIndex + 1}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600">{q.sourceTag}</span>
                  </div>
                  <h3 className="text-[14.5px] font-semibold text-slate-900 mb-2">{q.question}</h3>
                  <p className="text-[13.5px] text-slate-700 mb-3">
                    <span className="font-medium text-teal-900">Phương án đúng: </span>
                    {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                  </p>

                  <div className="space-y-2.5 pt-3 border-t border-slate-100 text-[13px] leading-relaxed">
                    <p className="text-slate-800">
                      <span className="font-semibold text-slate-900">Lời giải chi tiết: </span>
                      {q.teacherExplanation.replace(/\*\*/g, '')}
                    </p>
                    <p className="text-amber-900 bg-amber-50/70 border border-amber-200/80 rounded-md px-3 py-2 text-xs">
                      <span className="font-semibold">Lỗi học sinh thường mắc: </span>
                      {q.commonMistake}
                    </p>
                    <p className="text-xs text-slate-500">
                      <span className="font-medium">Gợi ý đã cấp cho Học sinh: </span>
                      {q.hint}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {lessonPackage.essayQuestions.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                2. Đáp án mẫu &amp; Hướng dẫn chấm tự luận
              </h2>
              <div className="space-y-4">
                {lessonPackage.essayQuestions.map((eq, i) => (
                  <article key={i} className="bg-white border border-slate-200 rounded-lg p-5 space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-teal-800">Bài {i + 1}</span>
                      <span className="font-mono text-[11px] text-slate-600">{eq.sourceTag}</span>
                    </div>
                    <h3 className="text-[14.5px] font-semibold text-slate-900">{eq.question}</h3>
                    <p className="text-[13.5px] text-slate-700 leading-relaxed">
                      <span className="font-semibold text-slate-900">Đáp án mẫu: </span>
                      {eq.sampleAnswer}
                    </p>
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
                      <span className="font-semibold text-slate-800">Hướng dẫn chấm: </span>
                      {eq.gradingRubric}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Zoom Lightbox for illustration images */}
      {zoomedIllustration && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setZoomedIllustration(null)}
        >
          <div
            className="max-w-3xl w-full bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 truncate">
                  {zoomedIllustration.title}
                </h3>
                <p className="font-mono text-[11px] text-teal-800">{zoomedIllustration.sourceTag}</p>
              </div>
              <button
                type="button"
                aria-label="Đóng ảnh"
                onClick={() => setZoomedIllustration(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomedIllustration.imageUrl}
              alt={zoomedIllustration.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain bg-slate-50"
            />
            <p className="px-5 py-3 text-xs text-slate-600">{zoomedIllustration.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}
