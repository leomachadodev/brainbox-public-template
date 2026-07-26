import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Plus, Star, Sparkles, ImagePlus } from "lucide-react";
import { Star as StarIcon, GitFork } from "lucide-react";
import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { EntityMenu } from "@/components/brainbox/EntityMenu";
import { AppDialog } from "@/components/brainbox/AppDialog";
import { MoveDialog } from "@/components/brainbox/MoveDialog";
import { EmptyState } from "@/components/brainbox/EmptyState";
import { GithubThumb } from "@/components/brainbox/GithubThumb";
import { useGithubLive } from "@/lib/github-live";
import { useGmailLive, isGmailUrl } from "@/lib/gmail-live";

import { useGithubMeta, formatCount } from "@/lib/github-meta";
import { Button } from "@/components/ui/button";
import {
  archiveApp,
  deleteApp,
  duplicateApp,
  LIVE_APP_TYPE_LABELS,
  selectAppsBySpace,
  selectSpace,
  toggleFavoriteApp,
  toggleFeaturedApp,
  updateApp,
  useBrainBox,
  type LiveApp,
} from "@/lib/brainbox-store";

export const Route = createFileRoute("/s/$spaceId/")({
  head: () => ({ meta: [{ title: "Space — BrainBox" }] }),
  component: SpacePage,
});

function SpacePage() {
  const { spaceId } = Route.useParams();
  const state = useBrainBox();
  const space = selectSpace(state, spaceId);
  if (!space) throw notFound();
  const apps = selectAppsBySpace(state, spaceId);

  const [dialog, setDialog] = useState<{ open: boolean; editing: LiveApp | null }>({
    open: false,
    editing: null,
  });
  const [moving, setMoving] = useState<LiveApp | null>(null);

  return (
    <Shell crumbs={[{ label: "Home", to: "/" }, { label: space.name }]}>
      <PageHeader
        eyebrow="Space"
        title={space.name}
        description={space.description || "Adicione Live Apps a este Space."}
        actions={
          <Button size="sm" onClick={() => setDialog({ open: true, editing: null })}>
            <Plus className="mr-1.5 h-4 w-4" /> Novo Live App
          </Button>
        }
      />

      {space.coverUrl && (
        <div className="mb-8 overflow-hidden rounded-2xl border border-border bg-surface">
          <img
            src={space.coverUrl}
            alt=""
            className="h-40 w-full object-cover"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
        </div>
      )}

      {apps.length === 0 ? (
        <EmptyState
          title="Nenhum Live App"
          description="Live Apps são recursos vivos — repositórios, sites, feeds, cursos, documentos, prompts, APIs."
          actionLabel="Criar Live App"
          onAction={() => setDialog({ open: true, editing: null })}
        />
      ) : (
        <div className="tile-grid">
          {apps.map((a) => (
            <AppCard
              key={a.id}
              app={a}
              spaceAccent={space.accent}
              onEdit={() => setDialog({ open: true, editing: a })}
              onMove={() => setMoving(a)}
            />
          ))}
          <button
            onClick={() => setDialog({ open: true, editing: null })}
            className="group flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface/30 p-5 text-muted-foreground transition-colors hover:border-border-strong hover:bg-surface-2 hover:text-foreground"
          >
            <Plus className="h-5 w-5" />
            <span className="text-sm">Novo Live App</span>
          </button>
        </div>
      )}

      <AppDialog
        open={dialog.open}
        spaceId={spaceId}
        editing={dialog.editing}
        onOpenChange={(v) => setDialog({ open: v, editing: v ? dialog.editing : null })}
      />
      <MoveDialog
        open={Boolean(moving)}
        app={moving}
        onOpenChange={(v) => !v && setMoving(null)}
      />
    </Shell>
  );
}

function AppCard({
  app,
  spaceAccent,
  onEdit,
  onMove,
}: {
  app: LiveApp;
  spaceAccent: string;
  onEdit: () => void;
  onMove: () => void;
}) {
  const gh = useGithubMeta(app.type === "github" ? app.url ?? null : null);
  const isGithub = app.type === "github" && !!app.url;
  const live = useGithubLive(app.id, isGithub ? app.url : undefined);
  const isGmail = isGmailUrl(app.url);
  const gmail = useGmailLive(isGmail);
  const fileRef = useRef<HTMLInputElement>(null);


  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => updateApp(app.id, { image: String(r.result) });
    r.readAsDataURL(f);
    e.target.value = "";
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-5 transition-colors hover:border-border-strong hover:bg-surface-2">
      <div className="flex items-start justify-between">
        <Link
          to="/s/$spaceId/a/$appId"
          params={{ spaceId: app.spaceId, appId: app.id }}
          className="flex min-w-0 items-start gap-3"
        >
          <div className="relative h-11 w-11 shrink-0">
            {app.image ? (
              <img
                src={app.image}
                alt=""
                className="h-11 w-11 rounded-lg object-cover"
              />
            ) : isGithub ? (
              <GithubThumb url={app.url} size={44} />
            ) : (
              <div
                className="grid h-11 w-11 place-items-center rounded-lg text-sm font-semibold text-background"
                style={{ backgroundColor: spaceAccent }}
              >
                {app.icon ?? app.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                fileRef.current?.click();
              }}
              className="absolute inset-0 grid place-items-center rounded-lg bg-background/70 opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Upload de imagem"
            >
              <ImagePlus className="h-4 w-4 text-foreground" />
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <div className="truncate text-sm font-medium text-foreground">
                {isGithub && gh.data ? gh.data.fullName : app.name}
              </div>
              {live.hasUpdate && (
                <span
                  aria-label="Novidades"
                  title="Atividade recente"
                  className="relative flex h-2 w-2"
                >
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
              )}
              {isGmail && gmail.connected && gmail.unreadCount > 0 && (
                <span
                  title={gmail.latest ? `${gmail.latest.subject} — ${gmail.latest.from}` : `${gmail.unreadCount} não lidos`}
                  className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-semibold text-background"
                >
                  {gmail.unreadCount > 99 ? "99+" : `${gmail.unreadCount}${gmail.hasMore ? "+" : ""}`}
                </span>
              )}
              {app.featured && <Sparkles className="h-3 w-3 text-muted-foreground" />}
            </div>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">

              {(isGithub && gh.data?.description) ||
                app.description ||
                LIVE_APP_TYPE_LABELS[app.type]}
            </p>
          </div>
        </Link>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onPickFile}
        />
        <div className="flex items-center gap-1">
          {app.favorite && <Star className="h-3.5 w-3.5 fill-current text-muted-foreground" />}
          <EntityMenu
            isFavorite={app.favorite}
            onEdit={onEdit}
            onMove={onMove}
            onDuplicate={() => duplicateApp(app.id)}
            onToggleFavorite={() => toggleFavoriteApp(app.id)}
            onArchive={() => archiveApp(app.id)}
            onDelete={() => deleteApp(app.id)}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
        <div className="flex min-w-0 items-center gap-3">
          <span className="uppercase tracking-widest">
            {LIVE_APP_TYPE_LABELS[app.type]}
          </span>
          {isGithub && gh.data && (
            <>
              {gh.data.language && (
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: languageDot(gh.data.language) }}
                  />
                  {gh.data.language}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <StarIcon className="h-3 w-3" /> {formatCount(gh.data.stars)}
              </span>
              <span className="inline-flex items-center gap-1">
                <GitFork className="h-3 w-3" /> {formatCount(gh.data.forks)}
              </span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleFeaturedApp(app.id)}
          className={`shrink-0 rounded px-1.5 py-0.5 transition-colors ${
            app.featured
              ? "bg-surface-2 text-foreground"
              : "hover:text-foreground"
          }`}
        >
          {app.featured ? "Em destaque" : "Destacar"}
        </button>
      </div>
    </div>
  );
}

function languageDot(lang: string) {
  const map: Record<string, string> = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5",
    Go: "#00ADD8",
    Rust: "#dea584",
  };
  return map[lang] ?? "#6e7681";
}
