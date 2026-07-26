import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { EmptyState } from "@/components/brainbox/EmptyState";
import { selectFavorites, useBrainBox, LIVE_APP_TYPE_LABELS } from "@/lib/brainbox-store";

export const Route = createFileRoute("/favorites")({
  head: () => ({ meta: [{ title: "Favoritos — BrainBox" }] }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const state = useBrainBox();
  const fav = selectFavorites(state);
  const empty = fav.spaces.length + fav.apps.length === 0;

  return (
    <Shell crumbs={[{ label: "Home", to: "/" }, { label: "Favoritos" }]}>
      <PageHeader
        eyebrow="Coleção"
        title="Favoritos"
        description="Tudo o que você marcou como favorito, em um só lugar."
      />
      {empty ? (
        <EmptyState
          title="Nada favoritado ainda"
          description="Use o menu (…) de qualquer Space ou Live App para favoritar."
        />
      ) : (
        <div className="flex flex-col gap-8">
          {fav.spaces.length > 0 && (
            <Section title="Spaces">
              {fav.spaces.map((s) => (
                <Link
                  key={s.id}
                  to="/s/$spaceId"
                  params={{ spaceId: s.id }}
                  className="rounded-lg border border-border bg-card p-4 hover:border-border-strong hover:bg-surface-2"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-8 w-8 rounded-md"
                      style={{ backgroundColor: s.accent }}
                    />
                    <div>
                      <div className="text-sm font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">Space</div>
                    </div>
                  </div>
                </Link>
              ))}
            </Section>
          )}
          {fav.apps.length > 0 && (
            <Section title="Live Apps">
              {fav.apps.map((a) => (
                <Link
                  key={a.id}
                  to="/s/$spaceId/a/$appId"
                  params={{ spaceId: a.spaceId, appId: a.id }}
                  className="rounded-lg border border-border bg-card p-4 hover:border-border-strong hover:bg-surface-2"
                >
                  <div className="text-sm font-medium">{a.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {LIVE_APP_TYPE_LABELS[a.type]}
                  </div>
                </Link>
              ))}
            </Section>
          )}
        </div>
      )}
    </Shell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {children}
      </div>
    </section>
  );
}
