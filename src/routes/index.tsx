import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { ImagePlus, Plus, Star } from "lucide-react";

import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { EntityMenu } from "@/components/brainbox/EntityMenu";
import { SpaceDialog } from "@/components/brainbox/SpaceDialog";
import { EmptyState } from "@/components/brainbox/EmptyState";
import { Button } from "@/components/ui/button";
import {
  archiveSpace,
  countAppsBySpace,
  deleteSpace,
  duplicateSpace,
  selectFeaturedApps,
  selectSpaces,
  toggleFavoriteSpace,
  updateApp,
  updateSpace,
  useBrainBox,
  type LiveApp,
  type Space,

} from "@/lib/brainbox-store";
import { LIVE_APP_TYPE_LABELS, selectAppsBySpace } from "@/lib/brainbox-store";
import { useGmailLive, isGmailUrl } from "@/lib/gmail-live";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BrainBox — Workspace OS" },
      {
        name: "description",
        content:
          "Um Workspace OS pessoal: transforme cada ferramenta em um aplicativo vivo organizado por Spaces.",
      },
      { property: "og:title", content: "BrainBox — Workspace OS" },
      {
        property: "og:description",
        content: "Um Workspace OS pessoal: transforme cada ferramenta em um aplicativo vivo organizado por Spaces.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const state = useBrainBox();
  const spaces = selectSpaces(state);
  const featured = selectFeaturedApps(state);

  const [spaceDialog, setSpaceDialog] = useState<{ open: boolean; editing: Space | null }>({
    open: false,
    editing: null,
  });

  return (
    <Shell crumbs={[{ label: "Home" }]}>
      <PageHeader
        eyebrow="Dashboard"
        title="Dashboard Principal"
        description="Visão geral de todos os seus Spaces e aplicativos vivos."
      />

      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Meus Espaços
          </h2>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSpaceDialog({ open: true, editing: null })}
          >
            <Plus className="mr-1.5 h-4 w-4" /> Novo Space
          </Button>
        </div>

        {spaces.length === 0 ? (
          <EmptyState
            title="Nenhum Space criado"
            description="Comece organizando seu trabalho em contextos como Desenvolvimento, IA, Conhecimento, Marketing, etc."
            actionLabel="Criar Space"
            onAction={() => setSpaceDialog({ open: true, editing: null })}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {spaces.map((s) => (
              <SpaceCard
                key={s.id}
                space={s}
                appsCount={countAppsBySpace(state, s.id)}
                hasGmail={selectAppsBySpace(state, s.id).some((a) => isGmailUrl(a.url))}
                onEdit={() => setSpaceDialog({ open: true, editing: s })}
              />
            ))}
            <button
              onClick={() => setSpaceDialog({ open: true, editing: null })}
              className="group flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface/30 p-4 text-muted-foreground transition-colors hover:border-border-strong hover:bg-surface-2 hover:text-foreground"
            >
              <Plus className="h-5 w-5" />
              <span className="text-sm">Novo Space</span>
            </button>

          </div>
        )}
      </section>

      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Apps em Destaque
          </h2>
          <span className="text-[11px] text-muted-foreground">
            marcados como destaque
          </span>
        </div>
        {featured.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface/30 p-6 text-sm text-muted-foreground">
            Nenhum Live App marcado como destaque. Dentro de um Space, use o
            menu do card para marcar como destaque.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {featured.map((a) => (
              <FeaturedAppCard key={a.id} app={a} />
            ))}
          </div>
        )}
      </section>

      <SpaceDialog
        open={spaceDialog.open}
        editing={spaceDialog.editing}
        onOpenChange={(v) => setSpaceDialog({ open: v, editing: v ? spaceDialog.editing : null })}
      />
    </Shell>
  );
}



function FeaturedAppCard({ app }: { app: LiveApp }) {
  const [imgError, setImgError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const showImage = !!app.image && !imgError;
  const isGmail = isGmailUrl(app.url);
  const gmail = useGmailLive(isGmail);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      updateApp(app.id, { image: String(r.result) });
      setImgError(false);
    };
    r.readAsDataURL(f);
    e.target.value = "";
  };

  return (
    <div className="group relative flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-border-strong hover:bg-surface-2">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onPickFile}
      />
      <div className="flex items-center justify-between">
        <div className="relative">
          {showImage ? (
            <img
              src={app.image}
              alt=""
              className="h-9 w-9 rounded-lg border border-border object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-surface-2 text-sm">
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
            title="Enviar imagem"
            className="absolute -bottom-1 -right-1 hidden h-5 w-5 place-items-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-foreground group-hover:grid"
          >
            <ImagePlus className="h-3 w-3" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          {isGmail && gmail.connected && gmail.unreadCount > 0 && (
            <span
              title={gmail.latest ? `${gmail.latest.subject} — ${gmail.latest.from}` : `${gmail.unreadCount} não lidos`}
              className="inline-flex items-center rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400"
            >
              ● {gmail.unreadCount > 99 ? "99+" : `${gmail.unreadCount}${gmail.hasMore ? "+" : ""}`}
            </span>
          )}
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
            {LIVE_APP_TYPE_LABELS[app.type]}
          </span>
        </div>
      </div>
      <Link
        to="/s/$spaceId/a/$appId"
        params={{ spaceId: app.spaceId, appId: app.id }}
        className="min-w-0"
      >
        <div className="truncate text-sm font-medium text-foreground">
          {app.name}
        </div>
        {app.description && (
          <div className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {app.description}
          </div>
        )}
      </Link>
    </div>
  );
}


function SpaceCard({
  space,
  appsCount,
  hasGmail,
  onEdit,
}: {
  space: Space;
  appsCount: number;
  hasGmail: boolean;
  onEdit: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const showImage = !!space.coverUrl && !imgError;
  const gmail = useGmailLive(hasGmail);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      updateSpace(space.id, { coverUrl: String(r.result) });
      setImgError(false);
    };
    r.readAsDataURL(f);
    e.target.value = "";
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-4 transition-colors hover:border-border-strong hover:bg-surface-2">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${space.accent}, transparent)` }}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onPickFile}
      />
      <div className="flex items-start justify-between">
        <div className="relative">
          <Link to="/s/$spaceId" params={{ spaceId: space.id }} className="block">
            {showImage ? (
              <img
                src={space.coverUrl}
                alt=""
                className="h-9 w-9 shrink-0 rounded-lg border border-border object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <div
                className="grid h-9 w-9 place-items-center rounded-lg text-xs font-semibold text-background"
                style={{ backgroundColor: space.accent }}
              >
                {space.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileRef.current?.click();
            }}
            title="Enviar imagem"
            className="absolute -bottom-1 -right-1 hidden h-5 w-5 place-items-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-foreground group-hover:grid"
          >
            <ImagePlus className="h-3 w-3" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {hasGmail && gmail.connected && gmail.unreadCount > 0 && (
            <span
              title={gmail.latest ? `${gmail.latest.subject} — ${gmail.latest.from}` : `${gmail.unreadCount} não lidos`}
              className="inline-flex items-center rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400"
            >
              ● {gmail.unreadCount > 99 ? "99+" : `${gmail.unreadCount}${gmail.hasMore ? "+" : ""}`}
            </span>
          )}
          {space.favorite && (
            <Star className="h-3 w-3 fill-current text-muted-foreground" />
          )}
          <EntityMenu
            isFavorite={space.favorite}
            onEdit={onEdit}
            onDuplicate={() => duplicateSpace(space.id)}
            onToggleFavorite={() => toggleFavoriteSpace(space.id)}
            onArchive={() => archiveSpace(space.id)}
            onDelete={() => deleteSpace(space.id)}
            labelDelete="O Space e todos os Live Apps aninhados serão excluídos."
          />
        </div>
      </div>
      <Link
        to="/s/$spaceId"
        params={{ spaceId: space.id }}
        className="mt-4 flex min-w-0 flex-col"
      >
        <div className="truncate text-sm font-medium tracking-tight text-foreground">
          {space.name}
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          {appsCount} {appsCount === 1 ? "app" : "apps"}
        </div>
      </Link>
    </div>
  );
}

