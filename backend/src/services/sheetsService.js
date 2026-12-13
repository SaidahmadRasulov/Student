
import { env } from '../config/env.js';
import { settingsService } from './settingsService.js';

export async function fetchProjectsSheetGrid() {
  if (!env.appsScriptUrl || !env.apiSecret) {
    throw new Error(
      'APPS_SCRIPT_URL yoki API_SECRET sozlanmagan.'
    );
  }

  const sheetName =
    settingsService.getAll().activeSheetName ||
    env.projectsSheetName;

  const url = new URL(env.appsScriptUrl);

  url.searchParams.set('token', env.apiSecret);
  url.searchParams.set('sheet', sheetName);

  const response = await fetch(url.toString(), {
    method: 'GET',
    redirect: 'follow',
    headers: {
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(
      `Apps Script HTTP xatosi: ${response.status}`
    );
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(
      result.error || 'Google Sheets ma’lumotlarini olishda xatolik.'
    );
  }

  return {
    spreadsheetTitle: result.spreadsheetTitle || 'Saidahmad',
    sheetTitle: result.sheetTitle || sheetName,
    availableTabs: result.availableTabs || [],
    merges: result.merges || [],
    rowData: result.rowData || []
  };
}
