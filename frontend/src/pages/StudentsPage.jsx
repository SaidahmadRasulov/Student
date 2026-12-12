import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { StudentCard } from '../components/StudentCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function StudentsPage() {
  const { students, groups, loading, error, reload } = useShowcase();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialGroup = searchParams.get('group') || 'all';

  const [selectedGroup, setSelectedGroup] = useState(initialGroup);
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (selectedGroup !== 'all' && s.group !== selectedGroup) return false;
      if (
        q &&
        !s.fullName.toLowerCase().includes(q) &&
        !s.group.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, selectedGroup, search]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Users className="h-4 w-4" />
            <span>Ro‘yxat</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Talabalar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Jami {students.length} tadan {filtered.length} ta talaba ko‘rsatilmoqda
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Talaba ismini qidirish..."
              className="w-56 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={selectedGroup}
            onChange={(e) => handleGroupChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="all">Barcha guruhlar</option>
            {groups.map((g) => (
              <option key={g.id} value={g.name}>
                {g.name} ({g.studentCount})
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Qidiruv yoki guruh bo‘yicha talabalar topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      )}
    </div>
  );
}
