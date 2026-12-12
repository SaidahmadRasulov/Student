/**
 * Best Project Detection Engine
 *
 * CRITICAL BUSINESS RULE:
 * A project is a Best Project ONLY when its LINK TEXT FONT COLOR is RED in Google Sheets.
 *
 * Explicitly IGNORED:
 * - Cell background color (backgroundColor / backgroundColorStyle)
 * - Row or column background color
 * - Default blue hyperlink color
 * - Any other visual formatting (bold, italic, underline, font size)
 *
 * A single cell can contain multiple URLs separated by line breaks or whitespace.
 * Each URL is evaluated independently by mapping its [startIndex, endIndex) character
 * range in the cell text against `textFormatRuns[].startIndex`.
 */

const URL_REGEX = /https?:\/\/[^\s<>"')\]}]+/gi;

/**
 * Extracts normalized RGB channels { r, g, b } from a Google Sheets Color or ColorStyle object.
 * Google Sheets API represents RGB channels as floats in [0, 1] and omits zero channels.
 *
 * Returns null if no explicit RGB color is present (e.g., unset or themeColor-only like LINK).
 */
export function extractRgbColor(textFormat) {
  if (!textFormat || typeof textFormat !== 'object') {
    return null;
  }

  // Prefer foregroundColorStyle.rgbColor when present
  const style = textFormat.foregroundColorStyle;
  if (style && typeof style === 'object') {
    if (style.rgbColor && typeof style.rgbColor === 'object') {
      const rgb = style.rgbColor;
      if (
        rgb.red !== undefined ||
        rgb.green !== undefined ||
        rgb.blue !== undefined
      ) {
        return {
          r: Number(rgb.red ?? 0),
          g: Number(rgb.green ?? 0),
          b: Number(rgb.blue ?? 0),
        };
      }
    }
    // If themeColor is explicitly set (e.g. "LINK", "TEXT") without rgbColor, it's not custom red RGB
    if (style.themeColor) {
      return null;
    }
  }

  // Fallback to foregroundColor
  const fg = textFormat.foregroundColor;
  if (fg && typeof fg === 'object') {
    if (
      fg.red !== undefined ||
      fg.green !== undefined ||
      fg.blue !== undefined
    ) {
      return {
        r: Number(fg.red ?? 0),
        g: Number(fg.green ?? 0),
        b: Number(fg.blue ?? 0),
      };
    }
  }

  return null;
}

/**
 * Determines whether an RGB color { r, g, b } (0..1 scale) is RED.
 *
 * Matches:
 * - Pure red (1, 0, 0)
 * - Google Sheets standard reds (#cc0000 -> r=0.8, #990000 -> r=0.6, #ea4335 -> r=0.918, g=0.26, b=0.208)
 * - Dark/crimson reds where green and blue are zero or nearly zero
 *
 * Rejects:
 * - Blue hyperlink colors (e.g., #1155cc -> r=0.067, g=0.333, b=0.8)
 * - Black / gray (r=g=b)
 * - Orange / yellow (high green)
 * - Purple / magenta (high blue)
 */
export function isRedColor(rgb) {
  if (!rgb || typeof rgb !== 'object') {
    return false;
  }

  const r = Number(rgb.r ?? 0);
  const g = Number(rgb.g ?? 0);
  const b = Number(rgb.b ?? 0);

  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
    return false;
  }

  // Red must be prominent, green and blue must be zero or nearly zero,
  // and red must strongly dominate both green and blue.
  const isStrongRed = r >= 0.5;
  const isLowGreenAndBlue = g <= 0.28 && b <= 0.28;
  const isRedDominant = r - Math.max(g, b) >= 0.35;

  return isStrongRed && isLowGreenAndBlue && isRedDominant;
}

/**
 * Resolves the cell's base text format color, inspecting effectiveFormat first,
 * then userEnteredFormat. Never inspects backgroundColor.
 */
function getCellBaseRgb(cell) {
  const effectiveRgb = extractRgbColor(cell?.effectiveFormat?.textFormat);
  if (effectiveRgb) {
    return effectiveRgb;
  }
  const userEnteredRgb = extractRgbColor(cell?.userEnteredFormat?.textFormat);
  if (userEnteredRgb) {
    return userEnteredRgb;
  }
  return null;
}

/**
 * Builds normalized character-range runs from `cell.textFormatRuns`.
 * Each run covers [start, end) in the cell text and carries its resolved RGB color (or null).
 */
export function buildFormatRuns(cell, textLength) {
  const rawRuns = Array.isArray(cell?.textFormatRuns) ? cell.textFormatRuns : [];
  const baseRgb = getCellBaseRgb(cell);

  if (rawRuns.length === 0) {
    return [
      {
        start: 0,
        end: textLength,
        rgb: baseRgb,
        isRed: isRedColor(baseRgb),
        linkUri: cell?.hyperlink || null,
      },
    ];
  }

  // Sort defensively by startIndex (default 0 if omitted on first run)
  const sorted = [...rawRuns]
    .map((run) => ({
      start: typeof run.startIndex === 'number' ? run.startIndex : 0,
      format: run.format || {},
    }))
    .sort((a, b) => a.start - b.start);

  const runs = [];

  // If the first run starts after index 0, prepend an implicit base run for [0, firstStart)
  if (sorted[0].start > 0) {
    runs.push({
      start: 0,
      end: sorted[0].start,
      rgb: baseRgb,
      isRed: isRedColor(baseRgb),
      linkUri: null,
    });
  }

  for (let i = 0; i < sorted.length; i += 1) {
    const current = sorted[i];
    const nextStart = i + 1 < sorted.length ? sorted[i + 1].start : textLength;
    const end = Math.max(current.start, nextStart);

    // Check if this run explicitly sets a color or themeColor
    const hasExplicitColorOrTheme = Boolean(
      current.format?.foregroundColor ||
        current.format?.foregroundColorStyle?.rgbColor ||
        current.format?.foregroundColorStyle?.themeColor
    );

    const runRgb = hasExplicitColorOrTheme
      ? extractRgbColor(current.format)
      : baseRgb;

    runs.push({
      start: current.start,
      end,
      rgb: runRgb,
      isRed: isRedColor(runRgb),
      linkUri: current.format?.link?.uri || null,
    });
  }

  return runs;
}

/**
 * Determines if a specific character range [urlStart, urlEnd) is colored RED
 * by checking every overlapping formatting run individually.
 *
 * A URL is classified as red only if the majority (>50%) of its character span
 * falls inside red-colored formatting runs. This prevents false positives if
 * a single adjacent newline or punctuation character is formatted differently,
 * and ensures blue runs never become Best Projects.
 */
function isRangeRed(urlStart, urlEnd, runs) {
  const totalLen = Math.max(1, urlEnd - urlStart);
  let redChars = 0;

  for (const run of runs) {
    const overlapStart = Math.max(urlStart, run.start);
    const overlapEnd = Math.min(urlEnd, run.end);
    if (overlapEnd > overlapStart && run.isRed) {
      redChars += overlapEnd - overlapStart;
    }
  }

  return redChars / totalLen >= 0.5;
}

/**
 * Cleans trailing punctuation that may cling to URLs in free-form text.
 */
function sanitizeUrlMatch(rawUrl) {
  return rawUrl.replace(/[.,;!?]+$/, '');
}

/**
 * Extracts all project URLs from a single Google Sheets CellData object and
 * individually determines whether each URL is a Best Project (red font color).
 *
 * @param {object} cell - Google Sheets CellData object from spreadsheets.get(includeGridData=true)
 * @param {object} [options]
 * @param {boolean} [options.enableIsBestFallback=false] - Optional explicit isBest TRUE/FALSE fallback
 * @param {boolean|null} [options.explicitIsBest=null] - Optional explicit isBest column value
 * @returns {Array<{ url: string, isBest: boolean, detectionSource: string }>}
 */
export function extractProjectsFromCell(cell, options = {}) {
  const { enableIsBestFallback = false, explicitIsBest = null } = options;

  if (!cell || typeof cell !== 'object') {
    return [];
  }

  const text =
    typeof cell.formattedValue === 'string'
      ? cell.formattedValue
      : typeof cell.userEnteredValue?.stringValue === 'string'
        ? cell.userEnteredValue.stringValue
        : '';

  const runs = buildFormatRuns(cell, text.length);
  const results = [];
  const seenOffsets = new Set();

  // 1. Extract all explicit http(s):// URLs from cell text, preserving exact [start, end) indices
  if (text.trim().length > 0) {
    URL_REGEX.lastIndex = 0;
    let match;
    while ((match = URL_REGEX.exec(text)) !== null) {
      const cleaned = sanitizeUrlMatch(match[0]);
      if (!cleaned) continue;

      const start = match.index;
      const end = start + cleaned.length;
      seenOffsets.add(`${start}:${end}`);

      const redByFont = isRangeRed(start, end, runs);
      const isBest =
        redByFont || (enableIsBestFallback && explicitIsBest === true);

      results.push({
        url: cleaned,
        isBest,
        detectionSource: redByFont
          ? 'red_font_color'
          : enableIsBestFallback && explicitIsBest === true
            ? 'is_best_fallback'
            : 'standard',
      });
    }
  }

  // 2. Handle rich-text hyperlinks where display text is NOT a raw URL (e.g., "My Project" linked via run.format.link.uri)
  for (const run of runs) {
    if (!run.linkUri || !/^https?:\/\//i.test(run.linkUri)) continue;

    // Check if this run already had a raw URL extracted inside its range
    const alreadyCovered = results.some((r) => r.url === run.linkUri);
    if (alreadyCovered) continue;

    const isBest =
      run.isRed || (enableIsBestFallback && explicitIsBest === true);

    results.push({
      url: run.linkUri,
      isBest,
      detectionSource: run.isRed
        ? 'red_font_color'
        : enableIsBestFallback && explicitIsBest === true
          ? 'is_best_fallback'
          : 'standard',
    });
  }

  // 3. Handle cell-level hyperlink when display text had no URLs (e.g. =HYPERLINK("https://...", "Click here"))
  if (
    results.length === 0 &&
    typeof cell.hyperlink === 'string' &&
    /^https?:\/\//i.test(cell.hyperlink)
  ) {
    const baseRgb = getCellBaseRgb(cell);
    const redByFont = isRedColor(baseRgb);
    const isBest =
      redByFont || (enableIsBestFallback && explicitIsBest === true);

    results.push({
      url: cell.hyperlink,
      isBest,
      detectionSource: redByFont
        ? 'red_font_color'
        : enableIsBestFallback && explicitIsBest === true
          ? 'is_best_fallback'
          : 'standard',
    });
  }

  return results;
}
