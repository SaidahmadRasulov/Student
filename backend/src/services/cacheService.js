import { env } from '../config/env.js';
import { fetchProjectsSheetGrid } from './sheetsService.js';
import { transformSheetData } from './dataTransformer.js';
import { settingsService } from './settingsService.js';
import { enrichProjectsWithSiteMetadata } from './siteMetadataService.js';

class ShowcaseCacheService {
  constructor() {
    this.data = null;
    this.lastSyncedAt = null;
    this.expiresAt = null;
    this.connectionStatus = 'initializing';
    this.lastError = null;
    this.inFlightSync = null;
  }

  isCacheValid() {
    return Boolean(this.data && this.expiresAt && Date.now() < this.expiresAt);
  }

  async getData() {
    if (this.isCacheValid()) {
      return this.data;
    }
    return this.syncNow();
  }

  async syncNow() {
    if (this.inFlightSync) {
      return this.inFlightSync;
    }

    this.inFlightSync = (async () => {
      try {
        const currentSettings = settingsService.getAll();
        const rawGrid = await fetchProjectsSheetGrid();
        const transformed = transformSheetData(rawGrid, {
          enableIsBestFallback: currentSettings.enableIsBestFallback,
        });

        // Enrich every project with its live website title & description
        const enrichedProjects = await enrichProjectsWithSiteMetadata(transformed.projects);
        const enrichedMap = new Map(enrichedProjects.map((p) => [p.id, p]));

        transformed.projects = enrichedProjects;
        transformed.bestProjects = enrichedProjects.filter((p) => p.isBest);
        transformed.recentProjects = transformed.recentProjects.map(
          (p) => enrichedMap.get(p.id) || p
        );
        transformed.students = transformed.students.map((student) => ({
          ...student,
          projects: student.projects.map((p) => enrichedMap.get(p.id) || p),
        }));

        this.data = transformed;
        this.lastSyncedAt = new Date().toISOString();
        this.expiresAt = Date.now() + currentSettings.cacheTtlMs;
        this.connectionStatus = 'connected';
        this.lastError = null;

        return this.data;
      } catch (err) {
        this.connectionStatus = 'error';
        this.lastError = err?.message || 'Google Sheets sinxronizatsiyasida noma’lum xatolik';
        throw err;
      } finally {
        this.inFlightSync = null;
      }
    })();

    return this.inFlightSync;
  }

  getStatus() {
    const now = Date.now();
    const isFresh = this.isCacheValid();
    const currentSettings = settingsService.getAll();

    return {
      connectionStatus: this.connectionStatus,
      lastSyncedAt: this.lastSyncedAt,
      cacheStatus: this.data ? (isFresh ? 'fresh' : 'stale') : 'empty',
      cacheTtlMs: currentSettings.cacheTtlMs,
      expiresAt: this.expiresAt ? new Date(this.expiresAt).toISOString() : null,
      msUntilExpiry: this.expiresAt ? Math.max(0, this.expiresAt - now) : 0,
      lastError: this.lastError,
      spreadsheetId: env.spreadsheetId,
      sheetName: currentSettings.activeSheetName,
      isBestFallbackEnabled: currentSettings.enableIsBestFallback,
    };
  }
}

export const cacheService = new ShowcaseCacheService();
