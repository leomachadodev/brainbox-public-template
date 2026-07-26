import { useEffect, useState } from "react";
import { getGmailUnread } from "@/lib/gmail.functions";
import { supabase } from "@/integrations/supabase/client";


const POLL_MS = 60_000;

export type GmailLive = {
  loading: boolean;
  connected: boolean;
  unreadCount: number;
  hasMore: boolean;
  latest: { subject: string; from: string } | null;
  error: string | null;
};

export function isGmailUrl(url?: string | null): boolean {
  if (!url) return false;
  try {
    const h = new URL(url).hostname.toLowerCase();
    return h === "mail.google.com" || h.endsWith(".mail.google.com");
  } catch {
    return false;
  }
}

export function useGmailLive(enabled: boolean): GmailLive {
  const [state, setState] = useState<GmailLive>({
    loading: enabled,
    connected: false,
    unreadCount: 0,
    hasMore: false,
    latest: null,
    error: null,
  });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;

    const tick = async () => {
      if (document.hidden) return;
      try {
        const { data: sess } = await supabase.auth.getSession();
        if (!sess.session) {
          if (cancelled) return;
          setState({ loading: false, connected: false, unreadCount: 0, hasMore: false, latest: null, error: null });
          return;
        }
        const r = await getGmailUnread();

        if (cancelled) return;
        setState({
          loading: false,
          connected: r.connected,
          unreadCount: r.unreadCount,
          hasMore: "hasMore" in r ? r.hasMore : false,
          latest: r.latest,
          error: null,
        });
      } catch (e) {
        if (cancelled) return;
        console.warn("[gmail-live] fetch failed", e);
        setState((s) => ({ ...s, loading: false, error: e instanceof Error ? e.message : "erro" }));
      }
    };

    void tick();
    timer = setInterval(tick, POLL_MS);
    const onVis = () => {
      if (!document.hidden) void tick();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [enabled]);

  return state;
}
