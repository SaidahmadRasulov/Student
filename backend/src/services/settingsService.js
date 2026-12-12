import { env } from '../config/env.js';

/**
 * Runtime Admin Settings Service
 * Controls platform-wide visibility, feature toggles, active sheet tab, and cache TTL.
 * Note: Best Project counts are hidden from public pages by default (showBestCountsPublicly: false).
 */
class SettingsService {
  constructor() {
    this.settings = {
      showBestCountsPublicly: false,
      enableBestProjectsPage: true,
      enableRandomizer: true,
      enablePresentationMode: true,
      enableIsBestFallback: env.enableIsBestFallback,
      activeSheetName: env.projectsSheetName,
      cacheTtlMs: env.cacheTtlMs,
    };
  }

  getAll() {
    return { ...this.settings };
  }

  getPublicSettings() {
    return {
      showBestCountsPublicly: this.settings.showBestCountsPublicly,
      enableBestProjectsPage: this.settings.enableBestProjectsPage,
      enableRandomizer: this.settings.enableRandomizer,
      enablePresentationMode: this.settings.enablePresentationMode,
    };
  }

  update(patch = {}) {
    const next = { ...this.settings };
    let needsResync = false;

    if (typeof patch.showBestCountsPublicly === 'boolean') {
      next.showBestCountsPublicly = patch.showBestCountsPublicly;
    }
    if (typeof patch.enableBestProjectsPage === 'boolean') {
      next.enableBestProjectsPage = patch.enableBestProjectsPage;
    }
    if (typeof patch.enableRandomizer === 'boolean') {
      next.enableRandomizer = patch.enableRandomizer;
    }
    if (typeof patch.enablePresentationMode === 'boolean') {
      next.enablePresentationMode = patch.enablePresentationMode;
    }
    if (
      typeof patch.enableIsBestFallback === 'boolean' &&
      patch.enableIsBestFallback !== this.settings.enableIsBestFallback
    ) {
      next.enableIsBestFallback = patch.enableIsBestFallback;
      needsResync = true;
    }
    if (
      typeof patch.activeSheetName === 'string' &&
      patch.activeSheetName.trim() &&
      patch.activeSheetName.trim() !== this.settings.activeSheetName
    ) {
      next.activeSheetName = patch.activeSheetName.trim();
      needsResync = true;
    }
    if (
      typeof patch.cacheTtlMs === 'number' &&
      Number.isFinite(patch.cacheTtlMs) &&
      patch.cacheTtlMs >= 10_000
    ) {
      next.cacheTtlMs = Math.floor(patch.cacheTtlMs);
    }

    this.settings = next;
    return { settings: this.getAll(), needsResync };
  }
}

export const settingsService = new SettingsService();
