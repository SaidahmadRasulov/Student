import test from 'node:test';
import assert from 'node:assert/strict';
import { transformSheetData } from '../src/services/dataTransformer.js';

test('transformSheetData dynamically parses headers, groups, students, and Best Projects', () => {
  const mockPayload = {
    spreadsheetTitle: 'Saidahmad',
    sheetTitle: 'Projects',
    availableTabs: ['Jami', 'F131', 'F133', 'Projects'],
    rowData: [
      {
        values: [
          { formattedValue: 'Group' },
          { formattedValue: 'Student' },
          { formattedValue: 'HTML/CSS' },
          { formattedValue: 'JavaScript' },
          { formattedValue: 'React App' },
        ],
      },
      {
        values: [
          { formattedValue: 'F131' },
          { formattedValue: 'Azizbek Karimov' },
          {
            formattedValue: 'https://aziz-html.vercel.app',
            effectiveFormat: {
              textFormat: { foregroundColor: { red: 0.9, green: 0, blue: 0 } },
            },
          },
          {
            formattedValue: 'https://aziz-js1.vercel.app\nhttps://aziz-js2.vercel.app',
            textFormatRuns: [
              {
                startIndex: 0,
                format: { foregroundColor: { red: 0.067, green: 0.333, blue: 0.8 } },
              },
              {
                startIndex: 28,
                format: { foregroundColor: { red: 1, green: 0, blue: 0 } },
              },
            ],
          },
          { formattedValue: '' },
        ],
      },
      {
        values: [
          { formattedValue: 'F133' },
          { formattedValue: 'Madina Aliyeva' },
          {
            formattedValue: 'https://madina-html.vercel.app',
            effectiveFormat: {
              backgroundColor: { red: 1, green: 0, blue: 0 },
              textFormat: { foregroundColor: { red: 0.067, green: 0.333, blue: 0.8 } },
            },
          },
        ],
      },
      { values: [{ formattedValue: '' }, { formattedValue: '' }] },
    ],
  };

  const result = transformSheetData(mockPayload);

  assert.equal(result.stats.totalGroups, 2);
  assert.equal(result.stats.totalStudents, 2);
  assert.equal(result.stats.totalProjects, 4);
  assert.equal(result.stats.totalBestProjects, 2);

  const f131 = result.groups.find((g) => g.name === 'F131');
  assert.equal(f131.studentCount, 1);
  assert.equal(f131.projectCount, 3);
  assert.equal(f131.bestProjectCount, 2);

  const f133 = result.groups.find((g) => g.name === 'F133');
  assert.equal(f133.studentCount, 1);
  assert.equal(f133.projectCount, 1);
  assert.equal(f133.bestProjectCount, 0);
});

test('transformSheetData inherits group name for merged or blank Column A cells', () => {
  const mockPayload = {
    spreadsheetTitle: 'Saidahmad',
    sheetTitle: 'Projects',
    availableTabs: ['Projects'],
    rowData: [
      {
        values: [
          { formattedValue: 'Group' },
          { formattedValue: 'Student' },
          { formattedValue: 'Project 1' },
        ],
      },
      {
        values: [
          { formattedValue: '113' },
          { formattedValue: 'Ali Valiyev' },
          { formattedValue: 'https://ali.vercel.app' },
        ],
      },
      {
        values: [
          { formattedValue: '' },
          { formattedValue: 'Hasan Karimov' },
          { formattedValue: 'https://hasan.vercel.app' },
        ],
      },
    ],
  };

  const result = transformSheetData(mockPayload);
  assert.equal(result.stats.totalGroups, 1);
  assert.equal(result.groups[0].name, '113');
  assert.equal(result.groups[0].studentCount, 2);
  assert.equal(result.groups[0].projectCount, 2);
});

test('transformSheetData resolves Google Sheets merges for both Group (114) and Student columns', () => {
  const mockPayload = {
    spreadsheetTitle: 'Saidahmad',
    sheetTitle: 'Projects',
    availableTabs: ['Projects'],
    merges: [
      // Group 114 merged across rows 1..3
      { startRowIndex: 1, endRowIndex: 4, startColumnIndex: 0, endColumnIndex: 1 },
      // Student 1 merged across rows 1..2
      { startRowIndex: 1, endRowIndex: 3, startColumnIndex: 1, endColumnIndex: 2 },
    ],
    rowData: [
      {
        values: [
          { formattedValue: 'Group' },
          { formattedValue: 'Student' },
          { formattedValue: 'Project 1' },
        ],
      },
      {
        values: [
          { formattedValue: '114' },
          { formattedValue: 'Dilshodbek Tursunov' },
          { formattedValue: 'https://dilshod-1.vercel.app' },
        ],
      },
      {
        values: [
          { formattedValue: '' },
          { formattedValue: '' },
          { formattedValue: 'https://dilshod-2.vercel.app' },
        ],
      },
      {
        values: [
          { formattedValue: '' },
          { formattedValue: 'Zarina Rustamova' },
          { formattedValue: 'https://zarina.vercel.app' },
        ],
      },
    ],
  };

  const result = transformSheetData(mockPayload);
  assert.equal(result.stats.totalGroups, 1);
  assert.equal(result.groups[0].name, '114');
  assert.equal(result.stats.totalStudents, 2);
  assert.equal(result.stats.totalProjects, 3);
  const dilshod = result.students.find((s) => s.fullName === 'Dilshodbek Tursunov');
  assert.equal(dilshod.projectCount, 2);
});
