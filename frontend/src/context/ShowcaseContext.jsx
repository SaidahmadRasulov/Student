import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const ShowcaseContext = createContext(null);

const DEFAULT_PUBLIC_SETTINGS = {
  showBestCountsPublicly: false,
  enableBestProjectsPage: true,
  enableRandomizer: true,
  enablePresentationMode: true,
};

export function ShowcaseProvider({ children }) {
  const [statsData, setStatsData] = useState(null);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [bestProjects, setBestProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, groupsRes, studentsRes, projectsRes, bestRes] =
        await Promise.all([
          api.getStats(),
          api.getGroups(),
          api.getStudents(),
          api.getProjects(),
          api.getBestProjects(),
        ]);

      setStatsData(statsRes);
      setGroups(groupsRes.groups || []);
      setStudents(studentsRes.students || []);
      setProjects(projectsRes.projects || []);
      setBestProjects(bestRes.projects || []);
    } catch (err) {
      setError(err.message || 'Ma’lumotlarni yuklashda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const triggerSync = useCallback(async () => {
    setSyncing(true);
    setError(null);
    try {
      const syncResult = await api.syncNow();
      await loadAll();
      return syncResult;
    } catch (err) {
      setError(err.message || 'Sinxronizatsiya amalga oshmadi.');
      throw err;
    } finally {
      setSyncing(false);
    }
  }, [loadAll]);

  const updateSettings = useCallback(
    async (newSettings) => {
      const res = await api.updateAdminSettings(newSettings);
      await loadAll();
      return res;
    },
    [loadAll]
  );

  return (
    <ShowcaseContext.Provider
      value={{
        statsData,
        stats: statsData?.stats || {
          totalStudents: 0,
          totalGroups: 0,
          totalProjects: 0,
          totalBestProjects: 0,
        },
        recentProjects: statsData?.recentProjects || [],
        metadata: statsData?.metadata || {},
        syncStatus: statsData?.sync || null,
        publicSettings: statsData?.publicSettings || DEFAULT_PUBLIC_SETTINGS,
        groups,
        students,
        projects,
        bestProjects,
        loading,
        syncing,
        error,
        reload: loadAll,
        triggerSync,
        updateSettings,
      }}
    >
      {children}
    </ShowcaseContext.Provider>
  );
}

export function useShowcase() {
  const ctx = useContext(ShowcaseContext);
  if (!ctx) {
    throw new Error('useShowcase faqat ShowcaseProvider ichida ishlatilishi kerak');
  }
  return ctx;
}
