import { Link } from 'react-router-dom';
import { Award, ExternalLink, Layers, User } from 'lucide-react';

export function ProjectCard({ project }) {
  const isBest = Boolean(project.isBest);

  return (
    <article
      className={`card-hover flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm ${
        isBest
          ? 'border-rose-200 ring-1 ring-rose-100'
          : 'border-slate-200/80'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {project.category || project.title}
          </span>

          {isBest && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
              <Award className="h-3.5 w-3.5 text-rose-600" />
              Eng yaxshi
            </span>
          )}
        </div>

        <h3 className="mt-3 font-display text-lg font-bold text-slate-900 line-clamp-1">
          {project.title}
        </h3>

        {project.description && (
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-2">
            {project.description}
          </p>
        )}

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 shrink-0 text-slate-400" />
            <Link
              to={`/students/${encodeURIComponent(project.studentId)}`}
              className="font-medium text-slate-800 hover:text-indigo-600 hover:underline truncate"
            >
              {project.studentName}
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{project.group}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            isBest
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          }`}
        >
          <span>Loyihani ochish</span>
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}
