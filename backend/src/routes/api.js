import express from 'express';
import { cacheService } from '../services/cacheService.js';
import { settingsService } from '../services/settingsService.js';
import { asyncHandler, HttpError } from '../middleware/errorHandler.js';

const router = express.Router();

function normalizeQuery(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

/**
 * GET /api/health
 */
router.get('/health', (req, res) => {
  const status = cacheService.getStatus();
  res.json({
    status: status.connectionStatus === 'error' ? 'degraded' : 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    ...status,
  });
});

/**
 * GET /api/stats
 */
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const data = await cacheService.getData();
    res.json({
      stats: data.stats,
      recentProjects: data.recentProjects,
      metadata: data.metadata,
      sync: cacheService.getStatus(),
      publicSettings: settingsService.getPublicSettings(),
    });
  })
);

/**
 * GET /api/groups
 */
router.get(
  '/groups',
  asyncHandler(async (req, res) => {
    const data = await cacheService.getData();
    const search = normalizeQuery(req.query.search);

    const groups = search
      ? data.groups.filter((g) => g.name.toLowerCase().includes(search))
      : data.groups;

    res.json({
      total: groups.length,
      groups,
    });
  })
);

/**
 * GET /api/students
 */
router.get(
  '/students',
  asyncHandler(async (req, res) => {
    const data = await cacheService.getData();
    const groupFilter = normalizeQuery(req.query.group);
    const search = normalizeQuery(req.query.search);

    let students = data.students;

    if (groupFilter && groupFilter !== 'all') {
      students = students.filter(
        (s) =>
          s.group.toLowerCase() === groupFilter ||
          s.groupId.toLowerCase() === groupFilter
      );
    }

    if (search) {
      students = students.filter(
        (s) =>
          s.fullName.toLowerCase().includes(search) ||
          s.group.toLowerCase().includes(search)
      );
    }

    res.json({
      total: students.length,
      students: students.map(({ projects, ...summary }) => summary),
    });
  })
);

/**
 * GET /api/students/:id
 */
router.get(
  '/students/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      throw new HttpError(400, 'Talaba ID si talab qilinadi.');
    }

    const data = await cacheService.getData();
    const student = data.students.find((s) => s.id === id);

    if (!student) {
      throw new HttpError(404, `"${id}" ID li talaba topilmadi.`);
    }

    res.json({ student });
  })
);

/**
 * GET /api/projects
 */
router.get(
  '/projects',
  asyncHandler(async (req, res) => {
    const data = await cacheService.getData();
    const groupFilter = normalizeQuery(req.query.group);
    const categoryFilter = normalizeQuery(req.query.category);
    const search = normalizeQuery(req.query.search);
    const bestOnly = req.query.bestOnly === 'true';

    let projects = data.projects;

    if (bestOnly) {
      projects = projects.filter((p) => p.isBest);
    }

    if (groupFilter && groupFilter !== 'all') {
      projects = projects.filter(
        (p) =>
          p.group.toLowerCase() === groupFilter ||
          p.groupId.toLowerCase() === groupFilter
      );
    }

    if (categoryFilter && categoryFilter !== 'all') {
      projects = projects.filter(
        (p) => p.category.toLowerCase() === categoryFilter
      );
    }

    if (search) {
      projects = projects.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.studentName.toLowerCase().includes(search) ||
          p.group.toLowerCase().includes(search) ||
          p.url.toLowerCase().includes(search)
      );
    }

    res.json({
      total: projects.length,
      projects,
    });
  })
);

/**
 * GET /api/best-projects
 */
router.get(
  '/best-projects',
  asyncHandler(async (req, res) => {
    const data = await cacheService.getData();
    const groupFilter = normalizeQuery(req.query.group);
    const search = normalizeQuery(req.query.search);

    let bestProjects = data.bestProjects;

    if (groupFilter && groupFilter !== 'all') {
      bestProjects = bestProjects.filter(
        (p) =>
          p.group.toLowerCase() === groupFilter ||
          p.groupId.toLowerCase() === groupFilter
      );
    }

    if (search) {
      bestProjects = bestProjects.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.studentName.toLowerCase().includes(search) ||
          p.group.toLowerCase().includes(search) ||
          p.url.toLowerCase().includes(search)
      );
    }

    res.json({
      total: bestProjects.length,
      projects: bestProjects,
    });
  })
);

/**
 * GET /api/random-best-project
 */
router.get(
  '/random-best-project',
  asyncHandler(async (req, res) => {
    const data = await cacheService.getData();
    const groupFilter = normalizeQuery(req.query.group);
    const excludeId = typeof req.query.excludeId === 'string' ? req.query.excludeId : '';

    let pool = data.bestProjects;

    if (groupFilter && groupFilter !== 'all') {
      pool = pool.filter(
        (p) =>
          p.group.toLowerCase() === groupFilter ||
          p.groupId.toLowerCase() === groupFilter
      );
    }

    if (pool.length === 0) {
      return res.json({
        project: null,
        poolSize: 0,
        empty: true,
        message:
          groupFilter && groupFilter !== 'all'
            ? `"${req.query.group}" guruhida eng yaxshi loyihalar topilmadi.`
            : 'Hozircha eng yaxshi loyihalar mavjud emas.',
      });
    }

    const candidates =
      pool.length > 1 && excludeId
        ? pool.filter((p) => p.id !== excludeId)
        : pool;

    const selected = candidates[Math.floor(Math.random() * candidates.length)];

    return res.json({
      project: selected,
      poolSize: pool.length,
      empty: false,
    });
  })
);

/**
 * POST /api/sync
 */
router.post(
  '/sync',
  asyncHandler(async (req, res) => {
    const data = await cacheService.syncNow();
    res.json({
      success: true,
      message: 'Google Sheets ma’lumotlari muvaffaqiyatli sinxronlandi.',
      stats: data.stats,
      sync: cacheService.getStatus(),
    });
  })
);

/**
 * GET /api/admin/settings
 * Returns all admin-configurable platform settings.
 */
router.get('/admin/settings', (req, res) => {
  res.json({
    settings: settingsService.getAll(),
  });
});

/**
 * PUT /api/admin/settings
 * Updates platform visibility, feature toggles, active sheet tab, or cache TTL.
 */
router.put(
  '/admin/settings',
  asyncHandler(async (req, res) => {
    const { settings, needsResync } = settingsService.update(req.body || {});
    if (needsResync) {
      await cacheService.syncNow();
    }
    res.json({
      success: true,
      message: 'Sozlamalar muvaffaqiyatli saqlandi.',
      settings,
      resynced: needsResync,
      sync: cacheService.getStatus(),
    });
  })
);

export default router;
