// Lightweight "live" indicator for GitHub apps.
// Uses the public GitHub API's updated_at and marks the app as having activity
// since the user last visited its native screen. No OAuth required.

import { useEffect, useState } from "react";
import { fetchGithubRepoMeta } from "./github-meta";

const LAST_SEEN_KEY = "brainbox:gh:lastSeen:v1";

function readLastSeen(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(LAST_SEEN_KEY) || "{}");
  } catch {
    return {};
  }
}
function writeLastSeen(m: Record<string, number>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_SEEN_KEY, JSON.stringify(m));
  } catch {
    /* ignore */
  }
}

export function markAppSeen(appId: string) {
  const m = readLastSeen();
  m[appId] = Date.now();
  writeLastSeen(m);
}

/** Returns true if the repo has an updated_at newer than the last time
 * the user visited the app's native screen. Polls every 5 minutes. */
export function useGithubLive(appId: string, url: string | undefined): {
  hasUpdate: boolean;
  updatedAt: string | null;
} {
  const [state, setState] = useState<{ hasUpdate: boolean; updatedAt: string | null }>({
    hasUpdate: false,
    updatedAt: null,
  });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;

    async function tick() {
      const meta = await fetchGithubRepoMeta(url!);
      if (cancelled || !meta || !meta.updatedAt) return;
      const seen = readLastSeen()[appId] ?? 0;
      const updatedTs = new Date(meta.updatedAt).getTime();
      setState({
        hasUpdate: updatedTs > seen && seen > 0,
        updatedAt: meta.updatedAt,
      });
    }

    void tick();
    const id = window.setInterval(tick, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [appId, url]);

  return state;
}
