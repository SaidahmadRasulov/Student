import { Link } from 'react-router-dom';
import { ArrowRight, Award, FolderKanban, Layers } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';

export function StudentCard({ student }) {
  const { publicSettings } = useShowcase();
  const showBestCount = Boolean(publicSettings?.showBestCountsPublicly);

  const initials = student.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <Link
      to={`/students/${encodeURIComponent(student.id)}`}
      className="card-hover group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div>
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 font-display text-sm font-bold text-white shadow-sm">
            {initials || 'TL'}
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-indigo-600 truncate">
              {student.fullName}
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <span>{student.group}</span>
            </div>
          </div>
        </div>

        <div className={`mt-4 grid gap-2.5 ${showBestCount ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <FolderKanban className="h-3.5 w-3.5 text-indigo-500" />
              <span>Loyihalar</span>
            </div>
            <p className="mt-1 font-display text-lg font-bold text-slate-900">
              {student.projectCount}
            </p>
          </div>
          {showBestCount && (
            <div className="rounded-xl bg-rose-50/70 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs text-rose-700">
                <Award className="h-3.5 w-3.5 text-rose-600" />
                <span>Eng yaxshi</span>
              </div>
              <p className="mt-1 font-display text-lg font-bold text-rose-700">
                {student.bestProjectCount}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-indigo-600">
        <span>Portfolioni ko‘rish</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
