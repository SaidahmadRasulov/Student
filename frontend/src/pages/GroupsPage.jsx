import { useMemo, useState } from 'react';
import { Award, Layers, Search } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { GroupCard } from '../components/GroupCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function GroupsPage() {
  const { groups, publicSettings, loading, error, reload } = useShowcase();
  const [search, setSearch] = useState('');
  const [onlyWithBest, setOnlyWithBest] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groups.filter((g) => {
      if (onlyWithBest && g.bestProjectCount === 0) return false;
      if (q && !g.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [groups, search, onlyWithBest]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Layers className="h-4 w-4" />
            <span>O‘quv guruhlari</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Talabalar guruhlari
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ko‘rgazmadagi {groups.length} ta faol guruh
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Guruh nomini qidirish..."
              className="w-56 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {publicSettings.enableBestProjectsPage && (
            <button
              type="button"
              onClick={() => setOnlyWithBest((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                onlyWithBest
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Award className="h-4 w-4" />
              <span>Eng yaxshisi bor</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Qidiruv bo‘yicha guruhlar topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}
