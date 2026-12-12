import { env } from '../config/env.js';
import { getSheetsClient } from './googleAuth.js';
import { settingsService } from './settingsService.js';

/**
 * Fetches the active Projects sheet grid data from Google Sheets API v4
 * using spreadsheets.get with includeGridData=true so cell-level
 * textFormat, effectiveFormat, textFormatRuns, and merges are available.
 */
export async function fetchProjectsSheetGrid() {
  const sheets = await getSheetsClient();
  const sheetName = settingsService.getAll().activeSheetName || env.projectsSheetName;

  const response = await sheets.spreadsheets.get({
    spreadsheetId: env.spreadsheetId,
    ranges: [`'${sheetName}'!A:O`],
    includeGridData: true,
  });

  const spreadsheet = response.data;
  const targetSheet =
    spreadsheet.sheets?.find(
      (s) => s.properties?.title?.toLowerCase() === sheetName.toLowerCase()
    ) || spreadsheet.sheets?.[0];

  if (!targetSheet) {
    throw new Error(
      `"${env.spreadsheetId}" jadvalida "${sheetName}" varag‘i topilmadi.`
    );
  }

  const gridData = targetSheet.data?.[0];
  const rowData = Array.isArray(gridData?.rowData) ? gridData.rowData : [];

  return {
    spreadsheetTitle: spreadsheet.properties?.title || 'Saidahmad',
    sheetTitle: targetSheet.properties?.title || sheetName,
    availableTabs: (spreadsheet.sheets || [])
      .map((s) => s.properties?.title)
      .filter(Boolean),
    merges: Array.isArray(targetSheet.merges) ? targetSheet.merges : [],
    rowData,
  };
}
