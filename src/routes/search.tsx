import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { Input } from "@/components/ui/input";
import { LIVE_APP_TYPE_LABELS, useBrainBox } from "@/lib/brainbox-store";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [{ title: "Busca Global — BrainBox" }] }),
  component: SearchPage,
});

function SearchPage() {
  const state = useBrainBox();
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return { spaces: [], apps: [] };
    return {
      spaces: state.spaces.filter(
        (s) => !s.archivedAt && (s.name + s.description).toLowerCase().includes(term),
      ),
      apps: state.apps.filter(
        (a) =>
          !a.archivedAt &&
          (a.name + (a.description ?? "") + a.tags.join(" ")).toLowerCase().includes(term),
      ),
    };
  }, [state, q]);

  const total = results.spaces.length + results.apps.length;

  return (
    <Shell crumbs={[{ label: "Home", to: "/" }, { label: "Busca Global" }]}>
      <PageHeader
        eyebrow="Buscar"
        title="Busca Global"
        description="Pesquise em todos os Spaces e Live Apps."
      />
      <div className="relative mb-6 max-w-2xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar…"
          className="pl-9"
        />
      </div>

      {!q.trim() && (
        <p className="text-sm text-muted-foreground">Digite para começar.</p>
      )}

      {q.trim() && total === 0 && (
        <p className="text-sm text-muted-foreground">Nenhum resultado.</p>
      )}

      {total > 0 && (
        <div className="flex flex-col gap-8">
          {results.spaces.length > 0 && (
            <ResultGroup title="Spaces">
              {results.spaces.map((s) => (
                <Link
                  key={s.id}
                  to="/s/$spaceId"
                  params={{ spaceId: s.id }}
                  className="rounded-lg border border-border bg-card p-3 hover:border-border-strong"
                >
                  <div className="text-sm font-medium">{s.name}</div>
                  <div className="text-xs text-muted-foreground">Space</div>
                </Link>
              ))}
            </ResultGroup>
          )}
          {results.apps.length > 0 && (
            <ResultGroup title="Live Apps">
              {results.apps.map((a) => (
                <Link
                  key={a.id}
                  to="/s/$spaceId/a/$appId"
                  params={{ spaceId: a.spaceId, appId: a.id }}
                  className="rounded-lg border border-border bg-card p-3 hover:border-border-strong"
                >
                  <div className="text-sm font-medium">{a.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {LIVE_APP_TYPE_LABELS[a.type]}
                  </div>
                </Link>
              ))}
            </ResultGroup>
          )}
        </div>
      )}
    </Shell>
  );
}

function ResultGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h2>
      <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">{children}</div>
    </section>
  );
}
