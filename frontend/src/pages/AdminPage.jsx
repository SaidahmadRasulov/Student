import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Database,
  FolderKanban,
  Layers,
  RefreshCw,
  Save,
  Settings,
  Sliders,
  Users,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useShowcase } from '../context/ShowcaseContext.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 hover:bg-slate-50 transition-colors">
      <div>
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-indigo-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}

export function AdminPage() {
  const {
    stats,
    groups,
    syncStatus,
    metadata,
    loading,
    syncing,
    error,
    triggerSync,
    updateSettings,
  } = useShowcase();

  const [syncMessage, setSyncMessage] = useState(null);
  const [syncError, setSyncError] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    showBestCountsPublicly: false,
    enableBestProjectsPage: true,
    enableRandomizer: true,
    enablePresentationMode: true,
    enableIsBestFallback: false,
    activeSheetName: 'Projects',
    cacheTtlSeconds: 300,
  });

  useEffect(() => {
    api
      .getAdminSettings()
      .then((res) => {
        if (res?.settings) {
          setSettingsForm({
            showBestCountsPublicly: Boolean(res.settings.showBestCountsPublicly),
            enableBestProjectsPage: Boolean(res.settings.enableBestProjectsPage),
            enableRandomizer: Boolean(res.settings.enableRandomizer),
            enablePresentationMode: Boolean(res.settings.enablePresentationMode),
            enableIsBestFallback: Boolean(res.settings.enableIsBestFallback),
            activeSheetName: res.settings.activeSheetName || 'Projects',
            cacheTtlSeconds: Math.round((res.settings.cacheTtlMs || 300000) / 1000),
          });
        }
      })
      .catch(() => {});
  }, []);

  if (loading && !syncStatus) {
    return <LoadingState message="Admin panel yuklanmoqda..." />;
  }

  const handleSync = async () => {
    setSyncMessage(null);
    setSyncError(null);
    try {
      const res = await triggerSync();
      setSyncMessage(
        res?.message ||
          'Google Sheets ma’lumotlari sinxronlandi va eng yaxshi loyihalar qayta hisoblandi.'
      );
    } catch (err) {
      setSyncError(err.message || 'Sinxronizatsiyada xatolik yuz berdi.');
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    setSyncMessage(null);
    setSyncError(null);
    try {
      const res = await updateSettings({
        showBestCountsPublicly: settingsForm.showBestCountsPublicly,
        enableBestProjectsPage: settingsForm.enableBestProjectsPage,
        enableRandomizer: settingsForm.enableRandomizer,
        enablePresentationMode: settingsForm.enablePresentationMode,
        enableIsBestFallback: settingsForm.enableIsBestFallback,
        activeSheetName: settingsForm.activeSheetName,
        cacheTtlMs: Math.max(10, Number(settingsForm.cacheTtlSeconds) || 300) * 1000,
      });
      setSyncMessage(res?.message || 'Barcha boshqaruv sozlamalari saqlandi.');
    } catch (err) {
      setSyncError(err.message || 'Sozlamalarni saqlashda xatolik yuz berdi.');
    } finally {
      setSavingSettings(false);
    }
  };

  const isConnected = syncStatus?.connectionStatus === 'connected';
  const formattedSyncTime = syncStatus?.lastSyncedAt
    ? new Date(syncStatus.lastSyncedAt).toLocaleString('uz-UZ')
    : 'Hali sinxronlanmagan';

  const availableTabs =
    metadata?.availableTabs?.length > 0
      ? metadata.availableTabs
      : [settingsForm.activeSheetName || 'Projects'];

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Sarlavha */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Settings className="h-4 w-4" />
            <span>Tizim boshqaruvi</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Admin Boshqaruv Paneli
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Barcha bo‘limlar, Google Sheets sinxronizatsiyasi va yashirin Best
            Project statistikasi shu yerdan boshqariladi
          </p>
        </div>

        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'SINXRONLANMOQDA...' : 'HOZIR SINXRONLASH'}</span>
        </button>
      </div>

      {syncMessage && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{syncMessage}</span>
        </div>
      )}

      {(syncError || error || syncStatus?.lastError) && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Sinxronizatsiya xatoligi</p>
            <p className="mt-0.5 text-rose-700">
              {syncError || error || syncStatus?.lastError}
            </p>
          </div>
        </div>
      )}

      {/* To'liq statistika (Eng yaxshi loyihalar sanog'i faqat shu yerda ko'rinadi) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Jami talabalar"
          value={stats.totalStudents}
          icon={Users}
          accent="indigo"
        />
        <StatCard
          label="Jami guruhlar"
          value={stats.totalGroups}
          icon={Layers}
          accent="sky"
        />
        <StatCard
          label="Jami loyihalar"
          value={stats.totalProjects}
          icon={FolderKanban}
          accent="emerald"
        />
        <StatCard
          label="Eng yaxshi loyihalar"
          value={stats.totalBestProjects}
          icon={Award}
          accent="rose"
          subtitle="Faqat Admin panelda ko‘rinadi"
        />
      </div>

      {/* Platformani boshqarish sozlamalari */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-indigo-600" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Platforma boshqaruvi va ko‘rinish sozlamalari
              </h2>
              <p className="text-xs text-slate-500">
                Ommaviy sahifalar va kesh qoidalarini bir joydan boshqaring
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={savingSettings}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
          >
            <Save className="h-4 w-4" />
            <span>{savingSettings ? 'Saqlanmoqda...' : 'Sozlamalarni saqlash'}</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          <ToggleRow
            label="Best Project sanoqlarini omma uchun ko‘rsatish"
            description="O‘chirilgan bo‘lsa, Best Project soni faqat Admin panelda ko‘rinadi"
            checked={settingsForm.showBestCountsPublicly}
            onChange={(val) =>
              setSettingsForm((prev) => ({ ...prev, showBestCountsPublicly: val }))
            }
          />
          <ToggleRow
            label="«Eng yaxshilar» sahifasini yoqish"
            description="Menyu va bosh sahifada Eng yaxshi loyihalar bo‘limini ko‘rsatadi"
            checked={settingsForm.enableBestProjectsPage}
            onChange={(val) =>
              setSettingsForm((prev) => ({ ...prev, enableBestProjectsPage: val }))
            }
          />
          <ToggleRow
            label="Tasodifiy tanlash (Randomizer) bo‘limini yoqish"
            description="Tasodifiy eng yaxshi loyiha tanlash sahifasini faollashtiradi"
            checked={settingsForm.enableRandomizer}
            onChange={(val) =>
              setSettingsForm((prev) => ({ ...prev, enableRandomizer: val }))
            }
          />
          <ToggleRow
            label="Taqdimot rejimini yoqish"
            description="Ota-onalar uchun to‘liq ekranli taqdimot sahnasini yoqadi"
            checked={settingsForm.enablePresentationMode}
            onChange={(val) =>
              setSettingsForm((prev) => ({ ...prev, enablePresentationMode: val }))
            }
          />
          <ToggleRow
            label="isBest ustuni zaxira qoidasi (Fallback)"
            description="Faqat jadvalda maxsus isBest (TRUE/FALSE) ustuni bo‘lsa yoqing"
            checked={settingsForm.enableIsBestFallback}
            onChange={(val) =>
              setSettingsForm((prev) => ({ ...prev, enableIsBestFallback: val }))
            }
          />

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Faol Google Sheets varag‘i
              </label>
              <select
                value={settingsForm.activeSheetName}
                onChange={(e) =>
                  setSettingsForm((prev) => ({
                    ...prev,
                    activeSheetName: e.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
              >
                {availableTabs.map((tab) => (
                  <option key={tab} value={tab}>
                    {tab}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kesh muddati (soniya)
              </label>
              <input
                type="number"
                min={10}
                value={settingsForm.cacheTtlSeconds}
                onChange={(e) =>
                  setSettingsForm((prev) => ({
                    ...prev,
                    cacheTtlSeconds: e.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Ulanish va Kesh holati */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Google Sheets ulanishi
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Holat</dt>
              <dd>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    isConnected
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isConnected ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                  {isConnected ? 'Ulangan' : 'Xatolik'}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Jadval nomi</dt>
              <dd className="font-semibold text-slate-900">
                {metadata?.spreadsheetTitle || 'Saidahmad'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Faol varaq</dt>
              <dd className="font-semibold text-slate-900">
                {syncStatus?.sheetName || 'Projects'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Eng yaxshi loyiha qoidasi</dt>
              <dd className="font-semibold text-rose-600">
                Faqat qizil rangli link matni
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Server keshi va sinxronizatsiya vaqti
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <Database className="h-4 w-4 text-slate-400" />
                <span>Kesh holati</span>
              </dt>
              <dd className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase text-slate-700">
                {syncStatus?.cacheStatus === 'fresh'
                  ? 'Yangi (Fresh)'
                  : syncStatus?.cacheStatus === 'stale'
                    ? 'Eskirgan'
                    : 'Bo‘sh'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>Oxirgi sinxronizatsiya</span>
              </dt>
              <dd className="font-medium text-slate-900">{formattedSyncTime}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Kesh amal qilish muddati</dt>
              <dd className="font-medium text-slate-900">
                {Math.round((syncStatus?.cacheTtlMs || 0) / 1000)} soniya
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">isBest zaxira ustuni</dt>
              <dd className="font-medium text-slate-900">
                {syncStatus?.isBestFallbackEnabled ? 'Yoqilgan' : 'O‘chirilgan'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Guruhlar kesimida Best Project jadvali (Faqat Admin uchun) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Guruhlar bo‘yicha statistika (Admin nazorati)
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Har bir guruhdagi talabalar, jami loyihalar va eng yaxshi loyihalar soni
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <th className="py-3 pr-4">Guruh</th>
                <th className="py-3 px-4 text-right">Talabalar</th>
                <th className="py-3 px-4 text-right">Jami loyihalar</th>
                <th className="py-3 pl-4 text-right text-rose-600">
                  Eng yaxshi loyihalar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {groups.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-semibold text-slate-900">
                    {g.name}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-700">
                    {g.studentCount}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-700">
                    {g.projectCount}
                  </td>
                  <td className="py-3 pl-4 text-right font-bold text-rose-600">
                    {g.bestProjectCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
