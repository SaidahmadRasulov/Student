import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, FolderKanban, Search } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { ProjectCard } from '../components/ProjectCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function ProjectsPage() {
  const { projects, groups, metadata, publicSettings, loading, error, reload } =
    useShowcase();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedGroup, setSelectedGroup] = useState(
    searchParams.get('group') || 'all'
  );
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [bestOnly, setBestOnly] = useState(false);
  const [search, setSearch] = useState('');

  const handleGroupChange = (val) => {
    setSelectedGroup(val);
    if (val === 'all') {
      searchParams.delete('group');
    } else {
      searchParams.set('group', val);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const categories = useMemo(() => {
    const cols = metadata?.projectColumns || [];
    if (cols.length > 0) return cols;
    return Array.from(new Set(projects.map((p) => p.category))).filter(Boolean);
  }, [metadata, projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (bestOnly && !p.isBest) return false;
      if (selectedGroup !== 'all' && p.group !== selectedGroup) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.studentName.toLowerCase().includes(q) &&
        !p.group.toLowerCase().includes(q) &&
        !p.url.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [projects, bestOnly, selectedGroup, selectedCategory, search]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <FolderKanban className="h-4 w-4" />
            <span>Katalog</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Barcha loyihalar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Jami {projects.length} tadan {filtered.length} ta loyiha ko‘rsatilmoqda
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Loyiha, talaba, havola..."
              className="w-56 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={selectedGroup}
            onChange={(e) => handleGroupChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Barcha guruhlar</option>
            {groups.map((g) => (
              <option key={g.id} value={g.name}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Barcha mavzular</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {publicSettings.enableBestProjectsPage && (
            <button
              type="button"
              onClick={() => setBestOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                bestOnly
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Award className="h-4 w-4" />
              <span>Faqat eng yaxshilar</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Tanlangan filtrlar bo‘yicha loyihalar topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
