import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { initBrainBoxStore } from "@/lib/brainbox-store";

type Status = "loading" | "in" | "out";

const PUBLIC_PATHS = new Set(["/auth"]);

export function AuthGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    initBrainBoxStore();

    supabase.auth.getSession().then(({ data }) => {
      setStatus(data.session ? "in" : "out");
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") setStatus("out");
      else if (session) setStatus("in");
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const isPublic = PUBLIC_PATHS.has(pathname);

  useEffect(() => {
    if (status === "out" && !isPublic) {
      navigate({ to: "/auth", replace: true });
    }
    if (status === "in" && pathname === "/auth") {
      navigate({ to: "/", replace: true });
    }
  }, [status, pathname, isPublic, navigate]);

  if (status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-muted-foreground">
        <div className="text-sm">Carregando…</div>
      </div>
    );
  }
  if (status === "out" && !isPublic) return null;

  return <>{children}</>;
}
