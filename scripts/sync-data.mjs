import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'data', 'projects.json');

const GITHUB_USERNAME = 'Felipe-ING-Rojas';
const GITHUB_API_BASE = 'https://api.github.com';
const NOTION_API_BASE = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_PAGES = 50;

/**
 * Optionally loads unset environment variables from local .env files.
 * Existing process.env values (such as GitHub Actions secrets) always take precedence.
 */
async function loadLocalEnv() {
  const envFiles = ['.env', '.env.local'];

  for (const filename of envFiles) {
    const filePath = path.join(ROOT_DIR, filename);
    let content;
    try {
      content = await readFile(filePath, 'utf8');
    } catch {
      continue;
    }

    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;

      const eqIndex = line.indexOf('=');
      if (eqIndex <= 0) continue;

      const key = line.slice(0, eqIndex).trim();
      if (!key || process.env[key] !== undefined) continue;

      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      process.env[key] = value;
    }
  }
}

/**
 * Sanitizes any private repo entry so it NEVER exposes sensitive metadata.
 * Private repos MUST strictly contain ONLY { name, isPrivate: true }.
 */
function sanitizeGitHubRepo(repo) {
  const isPrivate = Boolean(repo?.private ?? repo?.isPrivate);

  if (isPrivate) {
    return {
      name: String(repo.name),
      isPrivate: true,
    };
  }

  return {
    name: repo.name,
    description: repo.description ?? null,
    language: repo.language ?? null,
    stargazers_count: repo.stargazers_count ?? 0,
    html_url: repo.html_url,
    homepage:
      typeof repo.homepage === 'string' && repo.homepage.trim()
        ? repo.homepage.trim()
        : null,
    updated_at: repo.updated_at,
    isPrivate: false,
  };
}

/**
 * Reads existing public/data/projects.json for graceful fallback if an upstream API fails.
 */
async function readExistingData() {
  try {
    const raw = await readFile(OUTPUT_PATH, 'utf8');
    const parsed = JSON.parse(raw);

    const existingNotion = Array.isArray(parsed?.notionProjects)
      ? parsed.notionProjects
      : [];
    const existingGitHub = Array.isArray(parsed?.githubRepos)
      ? parsed.githubRepos.map(sanitizeGitHubRepo)
      : [];

    return {
      notionProjects: existingNotion,
      githubRepos: existingGitHub,
    };
  } catch {
    return {
      notionProjects: [],
      githubRepos: [],
    };
  }
}

/**
 * Fetches paginated GitHub repository lists.
 */
async function fetchGitHubPages(buildUrl, headers) {
  const allRepos = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url = buildUrl(page);
    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      const err = new Error(
        `GitHub API responded with HTTP ${response.status}${errorText ? `: ${errorText.slice(0, 200)}` : ''}`
      );
      err.status = response.status;
      throw err;
    }

    const batch = await response.json();
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    allRepos.push(...batch);

    if (batch.length < 100) {
      break;
    }
  }

  return allRepos;
}

/**
 * Syncs repositories for Felipe-ING-Rojas.
 * - Uses authenticated /user/repos when GH_TOKEN is available (including private repos).
 * - Falls back to public /users/Felipe-ING-Rojas/repos if GH_TOKEN is absent or returns 401/403.
 * - Strips all metadata from private repos so ONLY { name, isPrivate: true } is persisted.
 */
async function syncGitHubRepos(fallbackRepos) {
  const ghToken = process.env.GH_TOKEN?.trim();
  const baseHeaders = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-felipe-rojas-sync',
  };

  let rawRepos = null;

  if (ghToken) {
    try {
      const authedRepos = await fetchGitHubPages(
        (page) =>
          `${GITHUB_API_BASE}/user/repos?affiliation=owner&sort=updated&per_page=100&page=${page}`,
        {
          ...baseHeaders,
          Authorization: `Bearer ${ghToken}`,
        }
      );

      rawRepos = authedRepos.filter(
        (repo) =>
          repo?.owner?.login?.toLowerCase() === GITHUB_USERNAME.toLowerCase()
      );
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) {
        console.warn(
          `[sync-data] Warning: Authenticated GitHub request returned HTTP ${error.status}. Falling back to public repositories for ${GITHUB_USERNAME}.`
        );
      } else {
        console.warn(
          `[sync-data] Warning: Authenticated GitHub sync failed (${error.message}). Falling back to public repositories.`
        );
      }
    }
  } else {
    console.warn(
      `[sync-data] Warning: GH_TOKEN is not set. Fetching public repositories only for ${GITHUB_USERNAME}.`
    );
  }

  if (rawRepos === null) {
    try {
      const publicRepos = await fetchGitHubPages(
        (page) =>
          `${GITHUB_API_BASE}/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=100&page=${page}`,
        baseHeaders
      );

      rawRepos = publicRepos.filter(
        (repo) =>
          !repo?.private &&
          repo?.owner?.login?.toLowerCase() === GITHUB_USERNAME.toLowerCase()
      );
    } catch (error) {
      console.warn(
        `[sync-data] Warning: GitHub sync failed completely (${error.message}). Preserving ${fallbackRepos.length} existing GitHub repo(s).`
      );
      return fallbackRepos;
    }
  }

  // Preserve GitHub's sort=updated order while strictly stripping private repos.
  const sanitized = rawRepos.map((repo) => sanitizeGitHubRepo(repo));

  // Defense-in-depth validation: private repos must NEVER leak extra keys.
  for (const repo of sanitized) {
    if (repo.isPrivate) {
      const keys = Object.keys(repo);
      if (keys.length !== 2 || !keys.includes('name') || !keys.includes('isPrivate')) {
        throw new Error(
          `Security invariant violated for private repository "${repo.name}".`
        );
      }
    }
  }

  return sanitized;
}

/**
 * Extracts concatenated plain_text from a Notion title or rich_text property array.
 */
function extractPlainText(items) {
  if (!Array.isArray(items)) return '';
  return items
    .map((item) => (typeof item?.plain_text === 'string' ? item.plain_text : ''))
    .join('')
    .trim();
}

/**
 * Maps a raw Notion page object into the portfolio project schema.
 */
function mapNotionPage(page) {
  const props = page?.properties ?? {};

  const descriptionRichText =
    props['Descripción']?.rich_text ?? props['Descripcion']?.rich_text;
  const techMultiSelect =
    props['Tecnologías']?.multi_select ?? props['Tecnologias']?.multi_select ?? [];
  const portadaProp = props['Portada'];

  const coverUrl =
    portadaProp?.url ??
    portadaProp?.files?.[0]?.external?.url ??
    portadaProp?.files?.[0]?.file?.url ??
    page?.cover?.external?.url ??
    page?.cover?.file?.url ??
    null;

  return {
    id: page.id,
    name: extractPlainText(props['Nombre']?.title),
    description: extractPlainText(descriptionRichText),
    status: props['Estado']?.select?.name ?? 'Publicado',
    technologies: techMultiSelect
      .map((item) => item?.name)
      .filter((name) => typeof name === 'string' && name.trim().length > 0),
    demoUrl: props['Link Demo']?.url ?? null,
    githubUrl: props['Link GitHub']?.url ?? null,
    featured: Boolean(props['Destacado']?.checkbox),
    coverUrl,
  };
}

/**
 * Syncs published projects from the Notion database ("Portafolio - Proyectos").
 * Gracefully preserves fallback projects if credentials are missing or the API fails.
 */
async function syncNotionProjects(fallbackProjects) {
  const notionToken = process.env.NOTION_TOKEN?.trim();
  const databaseId = process.env.NOTION_DATABASE_ID?.trim();

  if (!notionToken || !databaseId) {
    console.warn(
      `[sync-data] Warning: NOTION_TOKEN or NOTION_DATABASE_ID is not set. Preserving ${fallbackProjects.length} existing Notion project(s).`
    );
    return fallbackProjects;
  }

  const allPages = [];
  let startCursor;

  try {
    for (let pageIndex = 0; pageIndex < MAX_PAGES; pageIndex += 1) {
      const body = {
        filter: {
          property: 'Estado',
          select: { equals: 'Publicado' },
        },
        page_size: 100,
      };

      if (startCursor) {
        body.start_cursor = startCursor;
      }

      const response = await fetch(
        `${NOTION_API_BASE}/databases/${encodeURIComponent(databaseId)}/query`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${notionToken}`,
            'Notion-Version': NOTION_VERSION,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        }
      );

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new Error(
          `Notion API responded with HTTP ${response.status}${errorText ? `: ${errorText.slice(0, 200)}` : ''}`
        );
      }

      const data = await response.json();
      if (Array.isArray(data?.results)) {
        allPages.push(...data.results);
      }

      if (!data?.has_more || !data?.next_cursor) {
        break;
      }

      startCursor = data.next_cursor;
    }
  } catch (error) {
    console.warn(
      `[sync-data] Warning: Notion sync failed (${error.message}). Preserving ${fallbackProjects.length} existing Notion project(s).`
    );
    return fallbackProjects;
  }

  return allPages
    .map(mapNotionPage)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}

async function main() {
  await loadLocalEnv();

  const existing = await readExistingData();
  const [notionProjects, githubRepos] = await Promise.all([
    syncNotionProjects(existing.notionProjects),
    syncGitHubRepos(existing.githubRepos),
  ]);

  const payload = {
    generatedAt: new Date().toISOString(),
    notionProjects,
    githubRepos,
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  const publicCount = githubRepos.filter((repo) => !repo.isPrivate).length;
  const privateCount = githubRepos.filter((repo) => repo.isPrivate).length;

  console.log(
    `[sync-data] Wrote ${OUTPUT_PATH} (${notionProjects.length} Notion projects, ${publicCount} public GitHub repos, ${privateCount} private GitHub repos).`
  );
}

main().catch((error) => {
  console.error(`[sync-data] Fatal error: ${error.message}`);
  process.exitCode = 1;
});
