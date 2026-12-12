import { google } from 'googleapis';
import { GoogleAuth, Impersonated } from 'google-auth-library';
import { env } from '../config/env.js';

const SHEETS_READONLY_SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly';

let cachedSheetsClient = null;

/**
 * Creates an authenticated Google Sheets v4 client using:
 * 1. Application Default Credentials (ADC), or
 * 2. Service Account Impersonation when IMPERSONATE_SERVICE_ACCOUNT is configured.
 *
 * Never exposes credentials or tokens to the frontend or hardcodes secrets.
 */
export async function getSheetsClient() {
  if (cachedSheetsClient) {
    return cachedSheetsClient;
  }

  const baseAuth = new GoogleAuth({
    scopes: [SHEETS_READONLY_SCOPE],
  });

  let authClient = await baseAuth.getClient();

  if (env.impersonateServiceAccount) {
    authClient = new Impersonated({
      sourceClient: authClient,
      targetPrincipal: env.impersonateServiceAccount,
      lifetime: 3600,
      delegates: [],
      targetScopes: [SHEETS_READONLY_SCOPE],
    });
  }

  cachedSheetsClient = google.sheets({
    version: 'v4',
    auth: authClient,
  });

  return cachedSheetsClient;
}

/**
 * Resets cached client (useful for testing or credential refresh).
 */
export function resetSheetsClient() {
  cachedSheetsClient = null;
}
