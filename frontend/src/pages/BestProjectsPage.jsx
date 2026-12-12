import { useMemo, useState } from 'react';
import { Award, Search, Sparkles } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { ProjectCard } from '../components/ProjectCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function BestProjectsPage() {
  const { bestProjects, groups, publicSettings, loading, error, reload } =
    useShowcase();
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [search, setSearch] = useState('');

  const showBestCount = Boolean(publicSettings?.showBestCountsPublicly);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bestProjects.filter((p) => {
      if (selectedGroup !== 'all' && p.group !== selectedGroup) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.studentName.toLowerCase().includes(q) &&
        !p.group.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bestProjects, selectedGroup, search]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="rounded-3xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 p-7 text-white shadow-lg sm:p-9">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ustozlar tanlovi</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
              Eng yaxshi loyihalar ko‘rgazmasi
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-rose-50 sm:text-base">
              Talabalarning eng saralangan, qizil rangda ajratib ko‘rsatilgan
              namunali ishlari.
            </p>
          </div>
          {showBestCount && (
            <div className="flex items-center gap-3 rounded-2xl bg-white/15 px-5 py-3.5 backdrop-blur-sm">
              <Award className="h-8 w-8 text-amber-200" />
              <div>
                <p className="text-xs font-medium text-rose-100">Jami saralangan</p>
                <p className="font-display text-2xl font-extrabold">
                  {bestProjects.length}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">
          {showBestCount
            ? `${filtered.length} ta eng yaxshi loyiha ko‘rsatilmoqda`
            : 'Saralangan namunali loyihalar'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Talaba yoki loyiha nomi..."
              className="w-56 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-rose-400 focus:outline-none"
          >
            <option value="all">Barcha guruhlar</option>
            {groups.map((g) => (
              <option key={g.id} value={g.name}>
                {showBestCount ? `${g.name} (${g.bestProjectCount})` : g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Tanlangan filtr bo‘yicha eng yaxshi loyihalar topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
