
try {
  const { default: dotenv } = await import('dotenv');
  dotenv.config();
} catch {
  // Environment variables are provided by the runtime.
}

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : fallback;
};

export const env = {
  port: parsePositiveInt(process.env.PORT, 4000),

  nodeEnv: process.env.NODE_ENV || 'development',

  frontendOrigin:
    process.env.FRONTEND_ORIGIN || 'http://localhost:5173',

  spreadsheetId:
    process.env.SPREADSHEET_ID ||
    '1aTPi9wYQAsEoOz0KhaXd0qnp5Gf0JBx55ZpBIB944YQ',

  projectsSheetName:
    process.env.PROJECTS_SHEET_NAME || 'Projects',

  appsScriptUrl:
    process.env.APPS_SCRIPT_URL || '',

  apiSecret:
    process.env.API_SECRET || '',

  impersonateServiceAccount:
    process.env.IMPERSONATE_SERVICE_ACCOUNT || '',

  cacheTtlMs:
    parsePositiveInt(process.env.CACHE_TTL_MS, 5 * 60 * 1000),

  enableIsBestFallback:
    process.env.ENABLE_IS_BEST_FALLBACK === 'true'
};
