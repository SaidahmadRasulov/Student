import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractProjectsFromCell,
  isRedColor,
} from '../src/services/bestProjectDetector.js';

test('isRedColor identifies Google Sheets red RGB values and rejects blue/black/orange', () => {
  // Pure red & Google Sheets red palette shades
  assert.equal(isRedColor({ r: 1, g: 0, b: 0 }), true);
  assert.equal(isRedColor({ r: 0.8, g: 0, b: 0 }), true);
  assert.equal(isRedColor({ r: 0.918, g: 0.26, b: 0.208 }), true);
  assert.equal(isRedColor({ r: 0.6, g: 0.02, b: 0.02 }), true);

  // Google Sheets default hyperlink blue (#1155cc)
  assert.equal(isRedColor({ r: 0.067, g: 0.333, b: 0.8 }), false);
  // Pure blue
  assert.equal(isRedColor({ r: 0, g: 0, b: 1 }), false);
  // Black / gray
  assert.equal(isRedColor({ r: 0, g: 0, b: 0 }), false);
  assert.equal(isRedColor({ r: 0.5, g: 0.5, b: 0.5 }), false);
  // Orange
  assert.equal(isRedColor({ r: 1, g: 0.6, b: 0 }), false);
  // Null / undefined
  assert.equal(isRedColor(null), false);
});

test('ignores cell background color and never treats blue links as Best Projects', () => {
  const cell = {
    formattedValue: 'https://student-site.vercel.app',
    userEnteredFormat: {
      // Red cell background MUST be ignored
      backgroundColor: { red: 1, green: 0, blue: 0 },
      textFormat: {
        foregroundColor: { red: 0.067, green: 0.333, b: 0.8 },
      },
    },
    effectiveFormat: {
      backgroundColor: { red: 1, green: 0, blue: 0 },
      textFormat: {
        foregroundColorStyle: {
          rgbColor: { red: 0.067, green: 0.333, blue: 0.8 },
        },
      },
    },
  };

  const result = extractProjectsFromCell(cell);
  assert.equal(result.length, 1);
  assert.equal(result[0].url, 'https://student-site.vercel.app');
  assert.equal(result[0].isBest, false);
});

test('detects single red-font URL via effectiveFormat and userEnteredFormat', () => {
  const cell = {
    formattedValue: 'https://awesome-app.netlify.app',
    effectiveFormat: {
      textFormat: {
        foregroundColor: { red: 0.85 }, // green & blue omitted = 0
      },
    },
  };

  const result = extractProjectsFromCell(cell);
  assert.equal(result.length, 1);
  assert.equal(result[0].isBest, true);
  assert.equal(result[0].detectionSource, 'red_font_color');
});

test('CRITICAL: cell with 2 red URLs and 6 blue URLs counts exactly 2 Best Projects', () => {
  const urls = [
    'https://proj1.example.com', // blue (0)
    'https://proj2.example.com', // RED  (1)
    'https://proj3.example.com', // blue (2)
    'https://proj4.example.com', // blue (3)
    'https://proj5.example.com', // RED  (4)
    'https://proj6.example.com', // blue (5)
    'https://proj7.example.com', // blue (6)
    'https://proj8.example.com', // blue (7)
  ];

  const text = urls.join('\n');
  const blueColor = { red: 0.067, green: 0.333, blue: 0.8 };
  const redColor = { red: 1, green: 0, blue: 0 };

  let offset = 0;
  const textFormatRuns = urls.map((u, idx) => {
    const run = {
      startIndex: idx === 0 ? undefined : offset, // Google Sheets often omits startIndex on run 0
      format: {
        foregroundColorStyle: {
          rgbColor: idx === 1 || idx === 4 ? redColor : blueColor,
        },
      },
    };
    offset += u.length + 1; // +1 for '\n'
    return run;
  });

  const cell = {
    formattedValue: text,
    effectiveFormat: {
      textFormat: {
        foregroundColor: blueColor,
      },
    },
    textFormatRuns,
  };

  const extracted = extractProjectsFromCell(cell);
  assert.equal(extracted.length, 8);

  const bestCount = extracted.filter((p) => p.isBest).length;
  assert.equal(bestCount, 2);

  assert.equal(extracted[0].isBest, false);
  assert.equal(extracted[1].isBest, true);
  assert.equal(extracted[2].isBest, false);
  assert.equal(extracted[3].isBest, false);
  assert.equal(extracted[4].isBest, true);
  assert.equal(extracted[5].isBest, false);
  assert.equal(extracted[6].isBest, false);
  assert.equal(extracted[7].isBest, false);
});

test('handles missing colors and themeColor LINK safely without false positives', () => {
  const cell = {
    formattedValue: 'https://plain-link.dev\nhttps://red-link.dev',
    textFormatRuns: [
      {
        startIndex: 0,
        format: {
          foregroundColorStyle: { themeColor: 'LINK' },
        },
      },
      {
        startIndex: 23,
        format: {
          foregroundColor: { red: 0.9, green: 0.05, blue: 0.05 },
        },
      },
    ],
  };

  const extracted = extractProjectsFromCell(cell);
  assert.equal(extracted.length, 2);
  assert.equal(extracted[0].isBest, false);
  assert.equal(extracted[1].isBest, true);
});

test('supports rich-text hyperlink run where display text is not a URL', () => {
  const cell = {
    formattedValue: 'Portfolio Demo\nSource Code',
    textFormatRuns: [
      {
        startIndex: 0,
        format: {
          foregroundColor: { red: 1 },
          link: { uri: 'https://portfolio.example.com' },
        },
      },
      {
        startIndex: 15,
        format: {
          foregroundColor: { red: 0.067, green: 0.333, blue: 0.8 },
          link: { uri: 'https://github.com/student/repo' },
        },
      },
    ],
  };

  const extracted = extractProjectsFromCell(cell);
  assert.equal(extracted.length, 2);
  assert.equal(extracted[0].url, 'https://portfolio.example.com');
  assert.equal(extracted[0].isBest, true);
  assert.equal(extracted[1].url, 'https://github.com/student/repo');
  assert.equal(extracted[1].isBest, false);
});

test('respects optional isBest fallback ONLY when explicitly enabled', () => {
  const cell = {
    formattedValue: 'https://fallback-test.com',
    effectiveFormat: {
      textFormat: { foregroundColor: { red: 0, green: 0, blue: 0 } },
    },
  };

  const disabled = extractProjectsFromCell(cell, {
    enableIsBestFallback: false,
    explicitIsBest: true,
  });
  assert.equal(disabled[0].isBest, false);

  const enabled = extractProjectsFromCell(cell, {
    enableIsBestFallback: true,
    explicitIsBest: true,
  });
  assert.equal(enabled[0].isBest, true);
  assert.equal(enabled[0].detectionSource, 'is_best_fallback');
});
