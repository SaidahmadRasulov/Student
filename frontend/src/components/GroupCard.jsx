import { Link } from 'react-router-dom';
import { ArrowRight, Award, FolderKanban, Users } from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';

export function GroupCard({ group }) {
  const { publicSettings } = useShowcase();
  const showBestCount = Boolean(publicSettings?.showBestCountsPublicly);

  return (
    <div className="card-hover flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-xl bg-indigo-50 px-3 py-1.5 font-display text-lg font-bold text-indigo-700">
            {group.name}
          </span>
          {showBestCount && group.bestProjectCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
              <Award className="h-3.5 w-3.5 text-rose-600" />
              {group.bestProjectCount} ta eng yaxshi
            </span>
          )}
        </div>

        <div className={`mt-5 grid gap-2 text-center ${showBestCount ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <div className="rounded-xl bg-slate-50 p-2.5">
            <Users className="mx-auto h-4 w-4 text-slate-400" />
            <p className="mt-1 font-display text-lg font-bold text-slate-900">
              {group.studentCount}
            </p>
            <p className="text-[11px] font-medium text-slate-500">Talabalar</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5">
            <FolderKanban className="mx-auto h-4 w-4 text-indigo-500" />
            <p className="mt-1 font-display text-lg font-bold text-slate-900">
              {group.projectCount}
            </p>
            <p className="text-[11px] font-medium text-slate-500">Loyihalar</p>
          </div>
          {showBestCount && (
            <div className="rounded-xl bg-rose-50/70 p-2.5">
              <Award className="mx-auto h-4 w-4 text-rose-600" />
              <p className="mt-1 font-display text-lg font-bold text-rose-700">
                {group.bestProjectCount}
              </p>
              <p className="text-[11px] font-medium text-rose-600">Eng yaxshi</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
        <Link
          to={`/students?group=${encodeURIComponent(group.name)}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <span>Talabalar</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to={`/projects?group=${encodeURIComponent(group.name)}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
        >
          <span>Loyihalar</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
