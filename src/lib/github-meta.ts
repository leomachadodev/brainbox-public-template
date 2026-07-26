// GitHub public repository metadata fetcher + tiny cache + React hook.
// Zero backend. Uses api.github.com unauthenticated endpoints.

import { useEffect, useState } from "react";

export interface GithubRepoMeta {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string | null;
  ownerAvatarUrl: string;
  ogImageUrl: string;
  htmlUrl: string;
}

const CACHE_KEY = "brainbox:gh:v1";
const TTL_MS = 1000 * 60 * 60 * 12; // 12h

type CacheEntry = { at: number; data: GithubRepoMeta | null };

function readCache(): Record<string, CacheEntry> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}
function writeCache(c: Record<string, CacheEntry>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {
    // ignore
  }
}

export function parseGithubUrl(
  input: string | undefined | null,
): { owner: string; repo: string } | null {
  if (!input) return null;
  const s = input.trim();
  const m =
    s.match(/^https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/\s#?]+)/i) ??
    s.match(/^([^/\s]+)\/([^/\s#?]+)$/);
  if (!m) return null;
  const owner = m[1];
  const repo = m[2].replace(/\.git$/i, "");
  if (!owner || !repo || owner === "orgs" || owner === "settings") return null;
  return { owner, repo };
}

const inflight = new Map<string, Promise<GithubRepoMeta | null>>();

export async function fetchGithubRepoMeta(
  url: string,
): Promise<GithubRepoMeta | null> {
  const parsed = parseGithubUrl(url);
  if (!parsed) return null;
  const key = `${parsed.owner}/${parsed.repo}`.toLowerCase();

  const cache = readCache();
  const cached = cache[key];
  if (cached && Date.now() - cached.at < TTL_MS) return cached.data;

  if (inflight.has(key)) return inflight.get(key)!;

  const p = (async () => {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
        { headers: { Accept: "application/vnd.github+json" } },
      );
      if (!res.ok) {
        const c = readCache();
        c[key] = { at: Date.now(), data: null };
        writeCache(c);
        return null;
      }
      const j = await res.json();
      const meta: GithubRepoMeta = {
        owner: j.owner?.login ?? parsed.owner,
        repo: j.name ?? parsed.repo,
        fullName: j.full_name ?? `${parsed.owner}/${parsed.repo}`,
        description: j.description ?? null,
        language: j.language ?? null,
        stars: j.stargazers_count ?? 0,
        forks: j.forks_count ?? 0,
        updatedAt: j.pushed_at ?? j.updated_at ?? null,
        ownerAvatarUrl:
          j.owner?.avatar_url ??
          `https://github.com/${parsed.owner}.png`,
        ogImageUrl: `https://opengraph.githubassets.com/1/${parsed.owner}/${parsed.repo}`,
        htmlUrl: j.html_url ?? `https://github.com/${parsed.owner}/${parsed.repo}`,
      };
      const c = readCache();
      c[key] = { at: Date.now(), data: meta };
      writeCache(c);
      return meta;
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, p);
  return p;
}

export function useGithubMeta(url: string | undefined | null) {
  const [state, setState] = useState<{
    loading: boolean;
    data: GithubRepoMeta | null;
  }>(() => {
    const parsed = parseGithubUrl(url ?? undefined);
    if (!parsed) return { loading: false, data: null };
    const cache = readCache();
    const key = `${parsed.owner}/${parsed.repo}`.toLowerCase();
    const cached = cache[key];
    if (cached && Date.now() - cached.at < TTL_MS) {
      return { loading: false, data: cached.data };
    }
    return { loading: true, data: null };
  });

  useEffect(() => {
    const parsed = parseGithubUrl(url ?? undefined);
    if (!parsed) {
      setState({ loading: false, data: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ loading: !s.data, data: s.data }));
    fetchGithubRepoMeta(url!).then((data) => {
      if (!cancelled) setState({ loading: false, data });
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return state;
}

// Rough language → hex color map (subset of GitHub linguist colors).
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#dea584",
  Java: "#b07219",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Dart: "#00B4AB",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
  Lua: "#000080",
  Zig: "#ec915c",
  Scala: "#c22d40",
};

export function languageColor(lang: string | null | undefined): string {
  if (!lang) return "#6e7681";
  return LANGUAGE_COLORS[lang] ?? "#6e7681";
}

// Generate an inline SVG data URL banner when no image is available.
export function generateRepoBanner(
  owner: string,
  repo: string,
  language: string | null,
): string {
  const color = languageColor(language);
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#0d1117" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="url(#g)"/>
  <g transform="translate(24,24)" fill="#fff" opacity="0.95">
    <path d="M16 0C7.16 0 0 7.16 0 16c0 7.07 4.58 13.07 10.94 15.19.8.15 1.09-.35 1.09-.77 0-.38-.01-1.39-.02-2.72-4.45.97-5.39-2.15-5.39-2.15-.73-1.85-1.78-2.34-1.78-2.34-1.45-.99.11-.97.11-.97 1.61.11 2.46 1.65 2.46 1.65 1.43 2.45 3.75 1.74 4.66 1.33.14-1.03.56-1.74 1.01-2.14-3.55-.4-7.29-1.78-7.29-7.91 0-1.75.62-3.17 1.65-4.29-.17-.4-.72-2.03.16-4.23 0 0 1.35-.43 4.42 1.64a15.35 15.35 0 0 1 8.04 0c3.07-2.07 4.42-1.64 4.42-1.64.88 2.2.33 3.83.16 4.23 1.03 1.12 1.65 2.54 1.65 4.29 0 6.15-3.75 7.5-7.31 7.9.57.49 1.08 1.46 1.08 2.95 0 2.13-.02 3.85-.02 4.37 0 .43.29.94 1.1.78C27.42 29.06 32 23.07 32 16 32 7.16 24.84 0 16 0z"/>
  </g>
  <text x="24" y="240" font-family="ui-sans-serif,system-ui,Segoe UI,Arial" font-size="18" fill="#ffffff" opacity="0.75">${escapeXml(owner)}</text>
  <text x="24" y="278" font-family="ui-sans-serif,system-ui,Segoe UI,Arial" font-size="34" font-weight="700" fill="#ffffff">${escapeXml(repo)}</text>
  ${language ? `<text x="24" y="352" font-family="ui-sans-serif,system-ui,Segoe UI,Arial" font-size="14" fill="#ffffff" opacity="0.75">● ${escapeXml(language)}</text>` : ""}
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (c) =>
    c === "<"
      ? "&lt;"
      : c === ">"
        ? "&gt;"
        : c === "&"
          ? "&amp;"
          : c === "'"
            ? "&apos;"
            : "&quot;",
  );
}

export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  if (n < 1_000_000) return Math.round(n / 1000) + "k";
  return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
}

export function formatRelative(iso: string | null): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diff = Date.now() - then;
  const d = Math.floor(diff / 86400000);
  if (d < 1) return "hoje";
  if (d < 2) return "ontem";
  if (d < 30) return `há ${d}d`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `há ${mo}mo`;
  return `há ${Math.floor(mo / 12)}a`;
}
