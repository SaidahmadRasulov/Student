/**
 * Website Metadata Enrichment Service
 *
 * Fetches each student project's live URL during sync (with concurrency limits,
 * short timeouts, and in-memory caching) to extract what the website is about:
 * - Real page title (<meta property="og:title">, <title>, or <h1>)
 * - Short description (<meta name="description">, <meta property="og:description">, or first <p>)
 *
 * Uses Node.js 18+ built-in fetch with zero external dependencies.
 */

const metadataCache = new Map();

const GENERIC_TITLES = new Set([
  'document',
  'react app',
  'vite + react',
  'vite app',
  'index',
  'home',
  'untitled',
  '404',
  'not found',
  'page not found',
]);

function decodeHtmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decodeHtmlEntities(String(html || '').replace(/<[^>]*>/g, ' '));
}

function extractMetaContent(html, attrName, attrValue) {
  const re1 = new RegExp(
    `<meta[^>]*${attrName}=["']${attrValue}["'][^>]*content=["']([^"']*)["'][^>]*>`,
    'i'
  );
  const re2 = new RegExp(
    `<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    'i'
  );
  const match = html.match(re1) || html.match(re2);
  return match ? decodeHtmlEntities(match[1]) : '';
}

export function parseWebsiteMetadata(html) {
  if (!html || typeof html !== 'string') {
    return { title: '', description: '' };
  }

  const ogTitle = extractMetaContent(html, 'property', 'og:title');
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch ? stripTags(titleMatch[1]) : '';
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Title = h1Match ? stripTags(h1Match[1]) : '';

  const pickNonGeneric = (candidate) => {
    if (!candidate) return '';
    if (GENERIC_TITLES.has(candidate.toLowerCase())) return '';
    return candidate.slice(0, 120);
  };

  const title =
    pickNonGeneric(ogTitle) ||
    pickNonGeneric(rawTitle) ||
    pickNonGeneric(h1Title) ||
    '';

  const metaDesc = extractMetaContent(html, 'name', 'description');
  const ogDesc = extractMetaContent(html, 'property', 'og:description');
  const pMatch = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const pDesc = pMatch ? stripTags(pMatch[1]) : '';

  const rawDesc = metaDesc || ogDesc || (pDesc.length >= 20 ? pDesc : '');
  const description = rawDesc ? rawDesc.slice(0, 220) : '';

  return { title, description };
}

export async function fetchSiteMetadata(url, timeoutMs = 3500) {
  if (!url || !/^https?:\/\//i.test(url)) {
    return { title: '', description: '' };
  }

  if (metadataCache.has(url)) {
    return metadataCache.get(url);
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'User-Agent': 'StudentShowcaseBot/1.0 (+https://localhost)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      const empty = { title: '', description: '' };
      metadataCache.set(url, empty);
      return empty;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      const empty = { title: '', description: '' };
      metadataCache.set(url, empty);
      return empty;
    }

    // Read only first ~64KB to stay fast
    const text = (await response.text()).slice(0, 65536);
    const parsed = parseWebsiteMetadata(text);
    metadataCache.set(url, parsed);
    return parsed;
  } catch {
    const empty = { title: '', description: '' };
    metadataCache.set(url, empty);
    return empty;
  }
}

/**
 * Enriches an array of project records in batches (concurrency = 8)
 * with live website titles and descriptions.
 */
export async function enrichProjectsWithSiteMetadata(projects, concurrency = 8) {
  if (!Array.isArray(projects) || projects.length === 0) {
    return projects;
  }

  const uniqueUrls = Array.from(new Set(projects.map((p) => p.url).filter(Boolean)));

  for (let i = 0; i < uniqueUrls.length; i += concurrency) {
    const batch = uniqueUrls.slice(i, i + concurrency);
    await Promise.all(batch.map((url) => fetchSiteMetadata(url)));
  }

  return projects.map((project) => {
    const meta = metadataCache.get(project.url);
    if (!meta) return project;

    return {
      ...project,
      title: meta.title || project.title,
      description: meta.description || project.description || '',
    };
  });
}

export function clearMetadataCache() {
  metadataCache.clear();
}
