import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Image as ImageIcon,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import type { LectureSlide, LessonIllustration } from '../types.ts';

interface LectureVideoPlayerProps {
  lessonTitle: string;
  slides: LectureSlide[];
  availableIllustrations?: LessonIllustration[];
  narrationScript: string;
  audioBase64?: string | null;
  audioMimeType?: string;
  isGeneratingAudio: boolean;
  audioError: string | null;
  selectedVoice: string;
  onChangeVoice: (voice: string) => void;
  onGenerateAudio: () => void;
  onUpdateSlides?: (nextSlides: LectureSlide[]) => void;
  onUpdateNarrationScript?: (script: string) => void;
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('./src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('./assets/') ||
    trimmed.startsWith('/SliceGen1/assets/')
  ) {
    return true;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const SLIDE_DURATION_MS = 5500;
const CANVAS_W = 1280;
const CANVAS_H = 720;

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawSlideOnCanvas(
  ctx: CanvasRenderingContext2D,
  slide: LectureSlide,
  slideIndex: number,
  totalSlides: number,
  lessonTitle: string,
  loadedImage: HTMLImageElement | null
) {
  // Background canvas
  const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(1, '#f0f5f6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle top bar accent
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, CANVAS_W, 8);

  // Header metadata
  ctx.fillStyle = '#0f766e';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Slide ${slideIndex + 1} / ${totalSlides}  ·  ${lessonTitle}`, 64, 58);

  // Source tag on right
  if (slide.sourceTag) {
    ctx.fillStyle = '#475569';
    ctx.font = '500 17px "JetBrains Mono", monospace';
    const tagW = ctx.measureText(slide.sourceTag).width;
    ctx.fillText(slide.sourceTag, CANVAS_W - 64 - tagW, 58);
  }

  // Divider hairline
  ctx.strokeStyle = '#d8e0e6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 78);
  ctx.lineTo(CANVAS_W - 64, 78);
  ctx.stroke();

  const hasImage = Boolean(loadedImage && loadedImage.complete && loadedImage.naturalWidth > 0);
  const contentWidth = hasImage ? 620 : CANVAS_W - 128;

  // Slide title
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 42px "Lora", Georgia, serif';
  const titleLines = wrapCanvasText(ctx, slide.title, contentWidth);
  let y = 148;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, 64, y);
    y += 52;
  }

  // Subtitle
  ctx.fillStyle = '#475569';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const subLines = wrapCanvasText(ctx, slide.subtitle, contentWidth);
  y += 4;
  for (const line of subLines.slice(0, 2)) {
    ctx.fillText(line, 64, y);
    y += 30;
  }

  // Bullet points (slightly tighter spacing when user adds 5–6 bullets)
  const visibleBullets = slide.bullets.filter((b) => b.trim().length > 0).slice(0, 6);
  const compactMode = visibleBullets.length > 4;
  y += compactMode ? 20 : 28;
  const bulletFontSize = compactMode ? 21 : 24;
  const lineStep = compactMode ? 28 : 34;
  const bulletGap = compactMode ? 9 : 14;
  ctx.font = `400 ${bulletFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  for (const bullet of visibleBullets) {
    if (y > CANVAS_H - 115) break;
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.arc(76, y - 7, compactMode ? 4.5 : 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    const bLines = wrapCanvasText(ctx, bullet, contentWidth - 40);
    for (const line of bLines.slice(0, 2)) {
      if (y > CANVAS_H - 115) break;
      ctx.fillText(line, 98, y);
      y += lineStep;
    }
    y += bulletGap;
  }

  // Right visual illustration panel
  if (hasImage && loadedImage) {
    const imgX = 720;
    const imgY = 118;
    const imgW = 496;
    const imgH = 420;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, 16);
    ctx.clip();

    // Cover fit
    const imgRatio = loadedImage.naturalWidth / loadedImage.naturalHeight;
    const boxRatio = imgW / imgH;
    let drawW = imgW;
    let drawH = imgH;
    let offsetX = imgX;
    let offsetY = imgY;
    if (imgRatio > boxRatio) {
      drawW = imgH * imgRatio;
      offsetX = imgX - (drawW - imgW) / 2;
    } else {
      drawH = imgW / imgRatio;
      offsetY = imgY - (drawH - imgH) / 2;
    }
    ctx.drawImage(loadedImage, offsetX, offsetY, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, 16);
    ctx.stroke();

    // Caption below image
    if (slide.visualCaption) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 16px "Plus Jakarta Sans", system-ui, sans-serif';
      const capLines = wrapCanvasText(ctx, slide.visualCaption, imgW);
      let capY = imgY + imgH + 24;
      for (const cl of capLines.slice(0, 2)) {
        ctx.fillText(cl, imgX, capY);
        capY += 20;
      }
    }
  }

  // Subtitle bar at bottom (clean readable caption strip)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  ctx.fillRect(0, CANVAS_H - 92, CANVAS_W, 92);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const narrLines = wrapCanvasText(ctx, slide.narration, CANVAS_W - 128);
  let ny = CANVAS_H - 52;
  if (narrLines.length > 1) ny = CANVAS_H - 58;
  for (const line of narrLines.slice(0, 2)) {
    const w = ctx.measureText(line).width;
    ctx.fillText(line, (CANVAS_W - w) / 2, ny);
    ny += 30;
  }

  // Progress bar along very bottom
  const pct = (slideIndex + 1) / Math.max(totalSlides, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, CANVAS_H - 6, CANVAS_W, 6);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(0, CANVAS_H - 6, CANVAS_W * pct, 6);
}

export function LectureVideoPlayer({
  lessonTitle,
  slides,
  availableIllustrations = [],
  narrationScript,
  audioBase64,
  audioMimeType = 'audio/wav',
  isGeneratingAudio,
  audioError,
  selectedVoice,
  onChangeVoice,
  onGenerateAudio,
  onUpdateSlides,
  onUpdateNarrationScript,
}: LectureVideoPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const slideImageInputRef = useRef<HTMLInputElement | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [audioObjectUrl, setAudioObjectUrl] = useState<string | null>(null);
  const [isEditingSlide, setIsEditingSlide] = useState(false);
  const [confirmDeleteSlide, setConfirmDeleteSlide] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [slideImageError, setSlideImageError] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const safeIdx = Math.min(currentIdx, Math.max(0, slides.length - 1));
  const safeSlide = slides[safeIdx] ?? slides[0];
  const canEdit = Boolean(onUpdateSlides);

  useEffect(() => {
    if (currentIdx !== safeIdx) {
      setCurrentIdx(safeIdx);
    }
  }, [currentIdx, safeIdx]);

  useEffect(() => {
    setConfirmDeleteSlide(false);
    setSlideImageError(null);
    setImageUrlInput(safeSlide?.imageUrl ?? '');
  }, [safeIdx, safeSlide?.imageUrl]);

  useEffect(() => {
    if (!syncNotice) return;
    const t = window.setTimeout(() => setSyncNotice(null), 2600);
    return () => window.clearTimeout(t);
  }, [syncNotice]);

  // Build object URL from base64 WAV audio cleanly
  useEffect(() => {
    if (!audioBase64) {
      setAudioObjectUrl(null);
      return;
    }
    try {
      const binary = atob(audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: audioMimeType });
      const url = URL.createObjectURL(blob);
      setAudioObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    } catch {
      setAudioObjectUrl(null);
    }
  }, [audioBase64, audioMimeType]);

  // Preload slide images
  const loadSlideImage = (url?: string): Promise<HTMLImageElement | null> => {
    if (!url) return Promise.resolve(null);
    const cached = imageCacheRef.current.get(url);
    if (cached && cached.complete) return Promise.resolve(cached);
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imageCacheRef.current.set(url, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  };

  // Paint active slide to canvas
  useEffect(() => {
    let active = true;
    const render = async () => {
      if (!canvasRef.current || !safeSlide) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      const safeUrl = safeSlide.imageUrl && isSafeImageUrl(safeSlide.imageUrl)
        ? safeSlide.imageUrl
        : undefined;
      const loaded = await loadSlideImage(safeUrl);
      if (!active) return;
      drawSlideOnCanvas(ctx, safeSlide, safeIdx, slides.length, lessonTitle, loaded);
    };
    void render();
    return () => {
      active = false;
    };
  }, [safeSlide, safeIdx, slides.length, lessonTitle]);

  // Auto-advance slides when playing
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentIdx((prev) => {
        if (prev >= slides.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, slides.length]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      audioRef.current?.pause();
    } else {
      if (currentIdx >= slides.length - 1) setCurrentIdx(0);
      setIsPlaying(true);
      if (audioRef.current && audioObjectUrl) {
        audioRef.current.currentTime = 0;
        void audioRef.current.play().catch(() => {});
      }
    }
  };

  const handleDownloadAudio = () => {
    if (!audioObjectUrl) return;
    const a = document.createElement('a');
    a.href = audioObjectUrl;
    a.download = 'thuyet-minh-bai-giang.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportWebmVideo = async () => {
    if (!canvasRef.current || slides.length === 0 || isExportingVideo) return;
    if (typeof MediaRecorder === 'undefined') {
      setExportNote('Trình duyệt hiện tại chưa hỗ trợ xuất video trực tiếp (MediaRecorder).');
      return;
    }

    setExportNote('Đang kết xuất video bài giảng (.webm)... Vui lòng chờ khoảng 12–15 giây.');
    setIsExportingVideo(true);
    setIsPlaying(false);

    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Không khởi tạo được canvas.');

      const stream = canvas.captureStream(24);
      const chunks: BlobPart[] = [];
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      });

      recorder.start();

      // Render each slide cleanly for 2.6 seconds so download is fast and smooth
      for (let i = 0; i < slides.length; i += 1) {
        const s = slides[i];
        setCurrentIdx(i);
        const img = await loadSlideImage(
          s.imageUrl && isSafeImageUrl(s.imageUrl) ? s.imageUrl : undefined
        );
        drawSlideOnCanvas(ctx, s, i, slides.length, lessonTitle, img);
        await new Promise((r) => window.setTimeout(r, 2600));
      }

      recorder.stop();
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'video-bai-giang-minh-hoa.webm';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setExportNote('Đã tải xuống video minh họa bài giảng (.webm).');
    } catch {
      setExportNote('Không thể xuất video trên trình duyệt này. Vui lòng thử lại.');
    } finally {
      setIsExportingVideo(false);
    }
  };

  // Slide editing handlers
  const updateCurrentSlide = (patch: Partial<LectureSlide>) => {
    if (!onUpdateSlides || !safeSlide) return;
    const next = slides.map((s, idx) => (idx === safeIdx ? { ...s, ...patch } : s));
    onUpdateSlides(next);
  };

  const handleUpdateBullet = (bulletIdx: number, value: string) => {
    if (!safeSlide) return;
    const nextBullets = safeSlide.bullets.map((b, idx) => (idx === bulletIdx ? value : b));
    updateCurrentSlide({ bullets: nextBullets });
  };

  const handleAddBullet = () => {
    if (!safeSlide) return;
    updateCurrentSlide({ bullets: [...safeSlide.bullets, ''] });
  };

  const handleRemoveBullet = (bulletIdx: number) => {
    if (!safeSlide) return;
    const nextBullets = safeSlide.bullets.filter((_, idx) => idx !== bulletIdx);
    updateCurrentSlide({ bullets: nextBullets.length > 0 ? nextBullets : [''] });
  };

  const handleAddSlide = () => {
    if (!onUpdateSlides) return;
    const insertAt = safeIdx + 1;
    const newSlide: LectureSlide = {
      title: `Slide mới ${slides.length + 1}`,
      subtitle: 'Nội dung bổ sung cho bài giảng',
      bullets: ['Ý chính thứ nhất', 'Ý chính thứ hai'],
      narration: 'Nội dung thuyết minh cho slide này.',
      visualCaption: '',
      sourceTag: safeSlide?.sourceTag || '[Tự biên soạn]',
      imageUrl: undefined,
    };
    const next = [...slides.slice(0, insertAt), newSlide, ...slides.slice(insertAt)];
    onUpdateSlides(next);
    setCurrentIdx(insertAt);
    setIsPlaying(false);
    setSyncNotice('Đã thêm slide mới.');
  };

  const handleDeleteSlide = () => {
    if (!onUpdateSlides || slides.length <= 1) return;
    const next = slides.filter((_, idx) => idx !== safeIdx);
    onUpdateSlides(next);
    setCurrentIdx(Math.max(0, safeIdx - 1));
    setConfirmDeleteSlide(false);
    setSyncNotice('Đã xóa slide.');
  };

  const handleMoveSlide = (direction: -1 | 1) => {
    if (!onUpdateSlides) return;
    const target = safeIdx + direction;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    const [moved] = next.splice(safeIdx, 1);
    next.splice(target, 0, moved);
    onUpdateSlides(next);
    setCurrentIdx(target);
  };

  const handleUploadSlideImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
      setSlideImageError('Chỉ hỗ trợ ảnh định dạng PNG, JPG, WEBP hoặc GIF.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setSlideImageError('Ảnh quá lớn (tối đa 2 MB để đảm bảo lưu trữ trên trình duyệt).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result && isSafeImageUrl(result)) {
        setSlideImageError(null);
        updateCurrentSlide({ imageUrl: result });
        setSyncNotice('Đã đổi ảnh minh họa cho slide.');
      }
    };
    reader.onerror = () => setSlideImageError('Không đọc được tệp ảnh.');
    reader.readAsDataURL(file);
  };

  const handleApplyImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) {
      setSlideImageError(null);
      updateCurrentSlide({ imageUrl: undefined });
      return;
    }
    if (!isSafeImageUrl(trimmed)) {
      setSlideImageError('Đường dẫn ảnh cần bắt đầu bằng https:// hoặc http://');
      return;
    }
    setSlideImageError(null);
    updateCurrentSlide({ imageUrl: trimmed });
    setSyncNotice('Đã cập nhật đường dẫn ảnh slide.');
  };

  const handleSyncNarrationScript = () => {
    if (!onUpdateNarrationScript) return;
    const combined = slides
      .map((s) => s.narration.trim())
      .filter(Boolean)
      .join(' ');
    onUpdateNarrationScript(combined);
    setSyncNotice('Đã cập nhật lời thuyết minh theo các slide đã sửa.');
  };

  if (!safeSlide) return null;

  return (
    <div className="space-y-4">
      {/* 16:9 Canvas lecture video player */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="relative bg-slate-100 aspect-video w-full">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full h-full block"
          />
        </div>

        {/* Transport controls bar */}
        <div className="px-4 py-3 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              disabled={isExportingVideo}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Phát video</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Slide trước"
              onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
              disabled={currentIdx === 0 || isExportingVideo}
              className="p-1.5 border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-slate-700 tabular-nums px-1">
              {safeIdx + 1} / {slides.length}
            </span>
            <button
              type="button"
              aria-label="Slide tiếp theo"
              onClick={() => setCurrentIdx((p) => Math.min(slides.length - 1, p + 1))}
              disabled={safeIdx >= slides.length - 1 || isExportingVideo}
              className="p-1.5 border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setIsEditingSlide((prev) => !prev);
                }}
                disabled={isExportingVideo}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                  isEditingSlide
                    ? 'bg-teal-50 border-teal-300 text-teal-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditingSlide ? 'Đóng sửa slide' : 'Sửa slide'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportWebmVideo}
              disabled={isExportingVideo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {isExportingVideo ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang xuất video...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải video (.webm)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Slide quick selector strip */}
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 mr-1">Chọn slide:</span>
          {slides.map((s, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isExportingVideo}
              onClick={() => setCurrentIdx(idx)}
              title={s.title}
              className={`min-w-[28px] h-7 px-2 text-xs font-medium rounded-md border transition-colors tabular-nums cursor-pointer ${
                idx === safeIdx
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400'
              }`}
            >
              {idx + 1}
            </button>
          ))}
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setIsEditingSlide(true);
                handleAddSlide();
              }}
              className="inline-flex items-center gap-1 h-7 px-2.5 text-[11px] font-medium text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-md whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Thêm slide</span>
            </button>
          )}
        </div>

        {exportNote && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
            {exportNote}
          </div>
        )}

        {/* Inline Slide Editor Panel */}
        {canEdit && isEditingSlide && (
          <div className="border-t border-slate-200 bg-[#fafbfc] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-900 tabular-nums">
                  Chỉnh sửa Slide {safeIdx + 1} / {slides.length}
                </h3>
                {syncNotice && (
                  <span className="text-xs text-teal-800 font-medium">{syncNotice}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  title="Chuyển sang trái"
                  disabled={safeIdx === 0}
                  onClick={() => handleMoveSlide(-1)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Trái</span>
                </button>
                <button
                  type="button"
                  title="Chuyển sang phải"
                  disabled={safeIdx >= slides.length - 1}
                  onClick={() => handleMoveSlide(1)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md disabled:opacity-40 cursor-pointer"
                >
                  <span>Phải</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleAddSlide}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm</span>
                </button>

                {slides.length > 1 &&
                  (confirmDeleteSlide ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleDeleteSlide}
                        className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                      >
                        Xác nhận xóa
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlide(false)}
                        className="px-2 py-1 text-xs text-slate-600 hover:bg-slate-200 rounded-md cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteSlide(true)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>
                  ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">Tiêu đề slide</span>
                <input
                  type="text"
                  value={safeSlide.title}
                  onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">Nhãn nguồn</span>
                <input
                  type="text"
                  value={safeSlide.sourceTag}
                  onChange={(e) => updateCurrentSlide({ sourceTag: e.target.value })}
                  placeholder="[Bài 1 - Mục I - Trang 6]"
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-md text-slate-800 focus:border-teal-600 focus:outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Phụ đề slide</span>
              <input
                type="text"
                value={safeSlide.subtitle}
                onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </label>

            {/* Editable bullets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">
                  Các ý chính hiển thị trên slide (khuyến nghị 2–5 ý gọn)
                </span>
                <button
                  type="button"
                  onClick={handleAddBullet}
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm ý chính</span>
                </button>
              </div>
              <div className="space-y-1.5">
                {safeSlide.bullets.map((bullet, bIdx) => (
                  <div key={bIdx} className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 tabular-nums w-4 shrink-0">
                      {bIdx + 1}.
                    </span>
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) => handleUpdateBullet(bIdx, e.target.value)}
                      placeholder={`Nội dung ý ${bIdx + 1}...`}
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      title="Xóa ý này"
                      onClick={() => handleRemoveBullet(bIdx)}
                      className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Narration caption */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">
                  Phụ đề / Lời thuyết minh đáy video
                </span>
                {onUpdateNarrationScript && (
                  <button
                    type="button"
                    onClick={handleSyncNarrationScript}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-800 hover:underline cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Đồng bộ sang lời thuyết minh AI</span>
                  </button>
                )}
              </div>
              <textarea
                rows={2}
                value={safeSlide.narration}
                onChange={(e) => updateCurrentSlide({ narration: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-900 focus:border-teal-600 focus:outline-none resize-y"
              />
            </div>

            {/* Slide Image Controls */}
            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <ImageIcon className="w-3.5 h-3.5 text-teal-700" />
                  <span>Ảnh minh họa trên slide</span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={slideImageInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={handleUploadSlideImage}
                  />
                  <button
                    type="button"
                    onClick={() => slideImageInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Tải ảnh lên</span>
                  </button>
                  {safeSlide.imageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        updateCurrentSlide({ imageUrl: undefined });
                        setImageUrlInput('');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Gỡ ảnh</span>
                    </button>
                  )}
                </div>
              </div>

              {availableIllustrations.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-slate-500">Ảnh có sẵn:</span>
                  {availableIllustrations.map((ill) => (
                    <button
                      key={ill.id}
                      type="button"
                      onClick={() => {
                        setSlideImageError(null);
                        updateCurrentSlide({
                          imageUrl: ill.imageUrl,
                          visualCaption: safeSlide.visualCaption || ill.caption,
                        });
                      }}
                      className={`flex items-center gap-1.5 pr-2 py-0.5 pl-0.5 rounded-md border text-[11px] cursor-pointer ${
                        safeSlide.imageUrl === ill.imageUrl
                          ? 'border-teal-600 bg-teal-50 text-teal-900 font-medium'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={ill.imageUrl}
                        alt={ill.title}
                        className="w-7 h-5 object-cover rounded-sm"
                      />
                      <span className="max-w-[140px] truncate">{ill.title}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Hoặc dán link ảnh (https://...)"
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyImageUrl}
                    className="px-2.5 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-md whitespace-nowrap cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>

                <input
                  type="text"
                  value={safeSlide.visualCaption}
                  onChange={(e) => updateCurrentSlide({ visualCaption: e.target.value })}
                  placeholder="Chú thích ngắn dưới ảnh minh họa"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:border-teal-600 focus:outline-none"
                />
              </div>

              {slideImageError && <p className="text-xs text-red-700">{slideImageError}</p>}
            </div>

            <p className="text-[11px] text-slate-500">
              Mọi thay đổi hiển thị ngay trên khung video phía trên và tự động lưu nháp trên trình
              duyệt. Hãy bấm <strong>Lưu vào Lưu trữ</strong> nếu muốn chốt thành một phiên bản mới.
            </p>
          </div>
        )}
      </div>

      {/* Auto audio narration panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-teal-700 shrink-0" />
            <h3 className="text-[13.5px] font-semibold text-slate-900">
              Âm thanh thuyết minh (Auto)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Chọn giọng đọc"
              value={selectedVoice}
              onChange={(e) => onChangeVoice(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              <option value="Kore">Giọng Kore (ấm áp)</option>
              <option value="Puck">Giọng Puck (tươi sáng)</option>
              <option value="Zephyr">Giọng Zephyr (rõ ràng)</option>
            </select>

            <button
              type="button"
              onClick={onGenerateAudio}
              disabled={isGeneratingAudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-md whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {isGeneratingAudio ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang tạo âm thanh...</span>
                </>
              ) : (
                <span>{audioObjectUrl ? 'Tạo lại âm thanh' : 'Tạo âm thanh ngay'}</span>
              )}
            </button>

            {audioObjectUrl && (
              <button
                type="button"
                onClick={handleDownloadAudio}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải .wav</span>
              </button>
            )}
          </div>
        </div>

        {audioError && (
          <p className="mt-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {audioError}
          </p>
        )}

        {audioObjectUrl ? (
          <audio ref={audioRef} controls src={audioObjectUrl} className="w-full mt-3 h-10" />
        ) : (
          <p className="mt-2.5 text-xs text-slate-500">
            Nhấn &ldquo;Tạo âm thanh ngay&rdquo; (hoặc bật Auto ở Trang chính) để tạo bản đọc giọng
            giáo viên bằng AI và phát đồng bộ với video slide.
          </p>
        )}

        <p className="mt-3 text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-md px-3.5 py-2.5">
          <span className="font-semibold text-slate-800">Lời thuyết minh: </span>
          {narrationScript}
        </p>
      </div>
    </div>
  );
}
