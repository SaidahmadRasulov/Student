import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Maximize2,
  Minimize2,
  User,
  X,
} from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function PresentationPage() {
  const { bestProjects, projects, publicSettings, loading, error, reload } =
    useShowcase();
  const navigate = useNavigate();
  const stageRef = useRef(null);

  const [mode, setMode] = useState('best');
  const [index, setIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const showBestCount = Boolean(publicSettings?.showBestCountsPublicly);
  const deck = mode === 'best' ? bestProjects : projects;
  const current = deck[index] || null;

  const goNext = useCallback(() => {
    if (deck.length === 0) return;
    setIndex((prev) => (prev + 1) % deck.length);
  }, [deck.length]);

  const goPrev = useCallback(() => {
    if (deck.length === 0) return;
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  }, [deck.length]);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement && stageRef.current) {
      await stageRef.current.requestFullscreen?.().catch(() => {});
    } else if (document.fullscreenElement) {
      await document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    setIndex(0);
  }, [mode]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key === 'Escape' && !document.fullscreenElement) {
        navigate('/');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, toggleFullscreen, navigate]);

  if (loading) return <LoadingState message="Taqdimot sahnasi tayyorlanmoqda..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950 p-6 text-white sm:p-10"
    >
      {/* Yuqori panel */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-bold tracking-tight text-indigo-300">
            Taqdimot rejimi
          </span>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('best')}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                mode === 'best'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {showBestCount
                ? `Eng yaxshi loyihalar (${bestProjects.length})`
                : 'Eng yaxshi loyihalar'}
            </button>
            <button
              type="button"
              onClick={() => setMode('all')}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                mode === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Barcha loyihalar ({projects.length})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span>Kichraytirish</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" />
                <span>To‘liq ekran (F)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition-colors"
          >
            <X className="h-4 w-4" />
            <span>Yopish</span>
          </button>
        </div>
      </div>

      {/* Asosiy slayd */}
      <div className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center py-8">
        {!current ? (
          <div className="text-center text-slate-400">
            Ushbu bo‘limda ko‘rsatish uchun loyihalar mavjud emas.
          </div>
        ) : (
          <div
            key={current.id}
            className="w-full animate-fade-in-up rounded-3xl border border-white/15 bg-gradient-to-br from-slate-900 to-indigo-950/90 p-8 shadow-2xl sm:p-14"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-xl bg-white/10 px-4 py-1.5 text-sm font-semibold text-indigo-200">
                {current.category}
              </span>

              {current.isBest && (
                <span className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-1.5 text-sm font-bold text-white shadow-lg shadow-rose-950/50">
                  <Award className="h-4 w-4" />
                  Eng yaxshi loyiha
                </span>
              )}
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              {current.studentName}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-6 text-lg text-slate-300 sm:text-xl">
              <span className="inline-flex items-center gap-2">
                <Layers className="h-5 w-5 text-indigo-400" />
                {current.group} guruhi
              </span>
              <span className="inline-flex items-center gap-2">
                <User className="h-5 w-5 text-indigo-400" />
                {current.title}
              </span>
            </div>

            {current.description && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {current.description}
              </p>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
              <p className="max-w-md truncate text-sm text-slate-400">
                {current.url}
              </p>

              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2.5 rounded-2xl px-7 py-4 text-base font-bold text-white shadow-lg transition-transform hover:scale-[1.02] ${
                  current.isBest
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                <span>Loyihani ochish</span>
                <ExternalLink className="h-5 w-5" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Pastki boshqaruv */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={goPrev}
          disabled={deck.length === 0}
          className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-40 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Oldingi</span>
        </button>

        <div className="text-sm font-semibold text-slate-300">
          {mode === 'best' && !showBestCount
            ? `${index + 1}-slayd`
            : deck.length > 0
              ? `${index + 1} / ${deck.length}`
              : '0 / 0'}
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={deck.length === 0}
          className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-40 transition-colors"
        >
          <span>Keyingi</span>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
