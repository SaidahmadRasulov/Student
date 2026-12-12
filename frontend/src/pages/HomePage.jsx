import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  FolderKanban,
  Layers,
  MonitorPlay,
  Shuffle,
  Sparkles,
  Users,
} from 'lucide-react';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { ProjectCard } from '../components/ProjectCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { ErrorState } from '../components/ErrorState.jsx';

export function HomePage() {
  const { stats, recentProjects, publicSettings, loading, error, reload } =
    useShowcase();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const showBestCount = Boolean(publicSettings?.showBestCountsPublicly);

  return (
    <div className="space-y-10 animate-fade-in-up">
      {/* Bosh banner (Hero) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-8 text-white shadow-xl sm:p-12">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-rose-500/15 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 ring-1 ring-white/15 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-rose-400" />
            <span>Talabalar loyihalari jonli ko‘rgazmasi</span>
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Talabalarning ijodiy va amaliy loyihalari ko‘rgazmasi
          </h1>
          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            O‘quvchilarimiz yaratgan veb-ilovalar, dizaynlar va interaktiv
            ishlanmalarni tomosha qiling.{' '}
            <span className="font-semibold text-rose-300">Eng yaxshi loyihalar</span>{' '}
            ustozlar tomonidan alohida ajratib ko‘rsatilgan.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {publicSettings.enableBestProjectsPage && (
              <Link
                to="/best-projects"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-950/30 hover:bg-rose-500 transition-colors"
              >
                <Award className="h-4 w-4" />
                <span>Eng yaxshi loyihalar</span>
              </Link>
            )}
            {publicSettings.enablePresentationMode && (
              <Link
                to="/presentation"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 transition-colors"
              >
                <MonitorPlay className="h-4 w-4" />
                <span>Taqdimot rejimi</span>
              </Link>
            )}
            {publicSettings.enableRandomizer && (
              <Link
                to="/random"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/25 px-5 py-3 text-sm font-semibold text-indigo-100 ring-1 ring-indigo-300/30 hover:bg-indigo-500/40 transition-colors"
              >
                <Shuffle className="h-4 w-4" />
                <span>Tasodifiy loyiha</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Asosiy ko'rsatkichlar (Best loyiha sanog'i faqat Admin panelda ko'rinadi) */}
      <section
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          showBestCount ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        }`}
      >
        <StatCard
          label="Jami talabalar"
          value={stats.totalStudents}
          icon={Users}
          accent="indigo"
          subtitle="Portfolio mualliflari"
        />
        <StatCard
          label="Jami guruhlar"
          value={stats.totalGroups}
          icon={Layers}
          accent="sky"
          subtitle="Faol o‘quv guruhlari"
        />
        <StatCard
          label="Jami loyihalar"
          value={stats.totalProjects}
          icon={FolderKanban}
          accent="emerald"
          subtitle="Topshirilgan jonli havolalar"
        />
        {showBestCount && (
          <StatCard
            label="Eng yaxshi loyihalar"
            value={stats.totalBestProjects}
            icon={Award}
            accent="rose"
            subtitle="Qizil rangda belgilangan"
          />
        )}
      </section>

      {/* Tezkor o'tish */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to="/groups"
          className="card-hover flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Guruhlar bo‘yicha ko‘rish
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Har bir guruh natijalarini solishtiring
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-indigo-600" />
        </Link>

        <Link
          to="/students"
          className="card-hover flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Talabalar ro‘yxati
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Har bir talabaning shaxsiy portfeli
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-indigo-600" />
        </Link>

        <Link
          to="/projects"
          className="card-hover flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Barcha loyihalar
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Topshirilgan barcha ishlarni qidiring
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-indigo-600" />
        </Link>
      </section>

      {/* So'nggi qo'shilgan loyihalar */}
      <section>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              So‘nggi qo‘shilgan loyihalar
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Google Sheets jadvalidan olingan eng yangi ishlar
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <span>Barchasini ko‘rish</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Jadvalda hozircha loyihalar topilmadi.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
