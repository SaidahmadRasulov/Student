import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ExternalLink,
  Layers,
  Shuffle,
  Sparkles,
  User,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function RandomBestPage() {
  const { groups, bestProjects, publicSettings, loading, error, reload } =
    useShowcase();
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [spinning, setSpinning] = useState(false);
  const [previewCandidate, setPreviewCandidate] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [emptyMessage, setEmptyMessage] = useState(null);
  const [pickError, setPickError] = useState(null);

  const showBestCount = Boolean(publicSettings?.showBestCountsPublicly);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const handlePickRandom = async () => {
    setSpinning(true);
    setEmptyMessage(null);
    setPickError(null);

    const pool =
      selectedGroup === 'all'
        ? bestProjects
        : bestProjects.filter((p) => p.group === selectedGroup);

    let intervalId = null;
    if (pool.length > 0) {
      intervalId = setInterval(() => {
        const randomPreview = pool[Math.floor(Math.random() * pool.length)];
        setPreviewCandidate(randomPreview);
      }, 90);
    }

    try {
      const [res] = await Promise.all([
        api.getRandomBestProject({
          group: selectedGroup,
          ...(selectedProject?.id ? { excludeId: selectedProject.id } : {}),
        }),
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]);

      if (intervalId) clearInterval(intervalId);
      setPreviewCandidate(null);

      if (res.empty || !res.project) {
        setSelectedProject(null);
        setEmptyMessage(
          res.message || 'Tanlangan guruhda eng yaxshi loyihalar topilmadi.'
        );
      } else {
        setSelectedProject(res.project);
      }
    } catch (err) {
      if (intervalId) clearInterval(intervalId);
      setPreviewCandidate(null);
      setPickError(err.message || 'Tasodifiy loyihani tanlashda xatolik yuz berdi.');
    } finally {
      setSpinning(false);
    }
  };

  const displayed = spinning ? previewCandidate : selectedProject;

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-in-up">
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
          <Sparkles className="h-3.5 w-3.5 text-rose-600" />
          <span>Omadli tanlov</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Tasodifiy eng yaxshi loyiha
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Barcha guruhlar yoki alohida guruhni tanlang va eng yaxshi loyihalardan
          birini tasodifiy tarzda namoyish eting.
        </p>
      </div>

      {/* Boshqaruv */}
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row">
        <select
          value={selectedGroup}
          onChange={(e) => {
            setSelectedGroup(e.target.value);
            setEmptyMessage(null);
          }}
          disabled={spinning}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none sm:w-64"
        >
          <option value="all">
            {showBestCount
              ? `Barcha guruhlar (${bestProjects.length} ta)`
              : 'Barcha guruhlar'}
          </option>
          {groups.map((g) => (
            <option key={g.id} value={g.name}>
              {showBestCount ? `${g.name} (${g.bestProjectCount} ta)` : g.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handlePickRandom}
          disabled={spinning}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition-all sm:w-auto"
        >
          <Shuffle className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} />
          <span>{spinning ? 'Tanlanmoqda...' : 'Tasodifiy tanlash'}</span>
        </button>
      </div>

      {pickError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center text-sm font-medium text-rose-700">
          {pickError}
        </div>
      )}

      {emptyMessage && !spinning && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Award className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-lg font-bold text-slate-800">
            Eng yaxshi loyihalar topilmadi
          </h3>
          <p className="mt-1 text-sm text-slate-500">{emptyMessage}</p>
        </div>
      )}

      {/* Natija kartasi */}
      {displayed && (
        <div
          className={`rounded-3xl border bg-white p-8 shadow-xl transition-all duration-300 ${
            spinning
              ? 'scale-[0.98] border-indigo-200 opacity-85'
              : 'scale-100 border-rose-200 animate-pulse-glow'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200">
              <Award className="h-4 w-4 text-rose-600" />
              Eng yaxshi loyiha
            </span>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {displayed.category}
            </span>
          </div>

          <h2 className="mt-5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {displayed.title}
          </h2>

          {displayed.description && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {displayed.description}
            </p>
          )}

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <User className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-xs font-medium text-slate-500">Talaba</p>
                <Link
                  to={`/students/${encodeURIComponent(displayed.studentId)}`}
                  className="font-display text-base font-bold text-slate-900 hover:text-indigo-600 hover:underline"
                >
                  {displayed.studentName}
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <Layers className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-xs font-medium text-slate-500">Guruh</p>
                <p className="font-display text-base font-bold text-slate-900">
                  {displayed.group}
                </p>
              </div>
            </div>
          </div>

          {!spinning && (
            <div className="mt-6">
              <a
                href={displayed.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-rose-200 hover:bg-rose-700 transition-colors"
              >
                <span>Jonli loyihani ochish</span>
                <ExternalLink className="h-5 w-5" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
