import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCcw, ExternalLink, Star, Sparkles, Pencil } from "lucide-react";
import { Shell } from "@/components/brainbox/Shell";
import { AppDialog } from "@/components/brainbox/AppDialog";
import { GithubThumb } from "@/components/brainbox/GithubThumb";
import { useGithubMeta, formatCount, formatRelative } from "@/lib/github-meta";
import { markAppSeen } from "@/lib/github-live";

import { Button } from "@/components/ui/button";
import {
  LIVE_APP_TYPE_DRIVER,
  LIVE_APP_TYPE_LABELS,
  selectApp,
  selectSpace,
  toggleFavoriteApp,
  toggleFeaturedApp,
  useBrainBox,
} from "@/lib/brainbox-store";

export const Route = createFileRoute("/s/$spaceId/a/$appId")({
  head: () => ({ meta: [{ title: "Live App — BrainBox" }] }),
  component: AppScreen,
});

function AppScreen() {
  const { spaceId, appId } = Route.useParams();
  const state = useBrainBox();
  const space = selectSpace(state, spaceId);
  const app = selectApp(state, appId);
  if (!space || !app) throw notFound();
  const gh = useGithubMeta(app.type === "github" ? app.url ?? null : null);
  const isGithub = app.type === "github" && !!app.url;

  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (isGithub) markAppSeen(app.id);
  }, [isGithub, app.id]);



  return (
    <Shell
      crumbs={[
        { label: "Home", to: "/" },
        { label: space.name, to: "/s/$spaceId", params: { spaceId: space.id } },
        { label: app.name },
      ]}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border bg-surface px-3 py-2">
            <Link
              to="/s/$spaceId"
              params={{ spaceId: space.id }}
              className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              aria-label="Voltar"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              aria-label="Recarregar"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
            </button>
            <div className="mx-2 flex min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground">
              <div
                className="h-3 w-3 shrink-0 rounded-sm"
                style={{ backgroundColor: space.accent }}
              />
              <span className="truncate">{app.url ?? `brainbox://${space.id}/${app.id}`}</span>
            </div>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              aria-label="Editar"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-6 p-8">
            <div className="flex items-center gap-4">
              {isGithub ? (
                <GithubThumb url={app.url} size={64} rounded="rounded-2xl" meta={gh.data} />
              ) : (
                <div
                  className="grid h-16 w-16 place-items-center rounded-2xl text-xl font-semibold text-background"
                  style={{ backgroundColor: space.accent }}
                >
                  {app.icon ?? app.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                  Live App · {LIVE_APP_TYPE_LABELS[app.type]}
                  {isGithub && gh.data && ` · ${gh.data.owner}`}
                </div>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                  {isGithub && gh.data ? gh.data.fullName : app.name}
                </h1>
                {(isGithub && gh.data?.description) || app.description ? (
                  <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                    {(isGithub && gh.data?.description) || app.description}
                  </p>
                ) : null}
                {app.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {app.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] text-muted-foreground"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="ghost" onClick={() => toggleFavoriteApp(app.id)}>
                <Star className={`mr-1.5 h-3.5 w-3.5 ${app.favorite ? "fill-current" : ""}`} />
                {app.favorite ? "Favorito" : "Favoritar"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => toggleFeaturedApp(app.id)}>
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {app.featured ? "Em destaque" : "Destacar"}
              </Button>
              {app.url && (
                <Button size="sm" variant="secondary" asChild>
                  <a href={app.url} target="_blank" rel="noreferrer">
                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                    Abrir origem
                  </a>
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border bg-surface/50 p-6 sm:grid-cols-4">
            {(isGithub && gh.data
              ? [
                  { label: "Owner", value: gh.data.owner },
                  { label: "Linguagem", value: gh.data.language ?? "—" },
                  { label: "Stars", value: formatCount(gh.data.stars) },
                  { label: "Forks", value: formatCount(gh.data.forks) },
                  { label: "Atualizado", value: formatRelative(gh.data.updatedAt) },
                  { label: "Driver", value: LIVE_APP_TYPE_DRIVER[app.type] },
                  { label: "Space", value: space.name },
                ]
              : [
                  { label: "Tipo", value: LIVE_APP_TYPE_LABELS[app.type] },
                  { label: "Driver", value: LIVE_APP_TYPE_DRIVER[app.type] },
                  { label: "Space", value: space.name },
                ]
            ).map((c) => (
              <div key={c.label} className="rounded-lg border border-border bg-card p-3">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  {c.label}
                </div>
                <div className="mt-1 truncate text-sm font-medium text-foreground">
                  {c.value}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border p-8">
            <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-10 text-center">
              <div className="mx-auto max-w-md">
                <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                  Tela nativa
                </div>
                <h2 className="mt-2 text-lg font-medium tracking-tight text-foreground">
                  Driver não conectado
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Este é o container do navegador embutido do BrainBox. Quando
                  o Driver de {LIVE_APP_TYPE_LABELS[app.type]} for conectado,
                  os dados vivos aparecerão aqui — sem abrir novas abas, popups
                  ou navegador externo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AppDialog
        open={editOpen}
        spaceId={space.id}
        editing={app}
        onOpenChange={setEditOpen}
      />
    </Shell>
  );
}
