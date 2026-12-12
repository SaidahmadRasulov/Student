import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, FolderKanban, Layers } from 'lucide-react';
import { api } from '../api/client.js';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { ProjectCard } from '../components/ProjectCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function StudentDetailPage() {
  const { id } = useParams();
  const { publicSettings } = useShowcase();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const showBestCount = Boolean(publicSettings?.showBestCountsPublicly);

  const loadStudent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getStudentById(id);
      setStudent(res.student);
    } catch (err) {
      setError(err.message || 'Talaba ma’lumotlarini yuklab bo‘lmadi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudent();
  }, [id]);

  if (loading) return <LoadingState message="Talaba portfeli yuklanmoqda..." />;
  if (error) return <ErrorState message={error} onRetry={loadStudent} />;
  if (!student) return null;

  return (
    <div className="space-y-8 animate-fade-in-up">
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Talabalarga qaytish</span>
      </Link>

      {/* Talaba sarlavhasi */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Layers className="h-3.5 w-3.5" />
              <span>{student.group} guruhi</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900">
              {student.fullName}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Topshirilgan loyihalar va ijodiy ishlar to‘plami
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-slate-50 px-5 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500">
                <FolderKanban className="h-4 w-4 text-indigo-500" />
                <span>Loyihalar</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                {student.projectCount}
              </p>
            </div>

            {showBestCount && (
              <div className="rounded-2xl bg-rose-50 px-5 py-3 text-center ring-1 ring-rose-100">
                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-rose-700">
                  <Award className="h-4 w-4 text-rose-600" />
                  <span>Eng yaxshi</span>
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-rose-700">
                  {student.bestProjectCount}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Talaba loyihalari */}
      <section>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Barcha topshirilgan loyihalar ({student.projects.length})
        </h2>

        {student.projects.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Ushbu talaba hali loyiha havolalarini topshirmagan.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {student.projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
