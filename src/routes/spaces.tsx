import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/brainbox/EmptyState";
import { SpaceDialog } from "@/components/brainbox/SpaceDialog";
import { EntityMenu } from "@/components/brainbox/EntityMenu";
import { Link } from "@tanstack/react-router";
import {
  archiveSpace,
  countAppsBySpace,
  deleteSpace,
  duplicateSpace,
  selectSpaces,
  toggleFavoriteSpace,
  useBrainBox,
  type Space,
} from "@/lib/brainbox-store";

export const Route = createFileRoute("/spaces")({
  head: () => ({ meta: [{ title: "Spaces — BrainBox" }] }),
  component: SpacesPage,
});

function SpacesPage() {
  const state = useBrainBox();
  const spaces = selectSpaces(state);
  const [dialog, setDialog] = useState<{ open: boolean; editing: Space | null }>({
    open: false,
    editing: null,
  });

  return (
    <Shell crumbs={[{ label: "Home", to: "/" }, { label: "Spaces" }]}>
      <PageHeader
        eyebrow="Todos"
        title="Spaces"
        description="Gerencie todos os seus contextos de trabalho."
        actions={
          <Button size="sm" onClick={() => setDialog({ open: true, editing: null })}>
            <Plus className="mr-1.5 h-4 w-4" /> Novo Space
          </Button>
        }
      />
      {spaces.length === 0 ? (
        <EmptyState
          title="Nenhum Space criado"
          description="Comece organizando seu trabalho em contextos."
          actionLabel="Criar Space"
          onAction={() => setDialog({ open: true, editing: null })}
        />
      ) : (
        <div className="tile-grid">
          {spaces.map((s) => (
            <div
              key={s.id}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-5 transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-px opacity-70"
                style={{ background: `linear-gradient(90deg, transparent, ${s.accent}, transparent)` }}
              />
              <div className="flex items-start justify-between">
                <Link to="/s/$spaceId" params={{ spaceId: s.id }}>
                  {s.coverUrl ? (
                    <img
                      src={s.coverUrl}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                      onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                    />
                  ) : (
                    <div
                      className="grid h-10 w-10 place-items-center rounded-lg text-sm font-semibold text-background"
                      style={{ backgroundColor: s.accent }}
                    >
                      {s.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </Link>
                <EntityMenu
                  isFavorite={s.favorite}
                  onEdit={() => setDialog({ open: true, editing: s })}
                  onDuplicate={() => duplicateSpace(s.id)}
                  onToggleFavorite={() => toggleFavoriteSpace(s.id)}
                  onArchive={() => archiveSpace(s.id)}
                  onDelete={() => deleteSpace(s.id)}
                />
              </div>
              <Link to="/s/$spaceId" params={{ spaceId: s.id }} className="mt-6">
                <div className="text-base font-medium">{s.name}</div>
                {s.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {s.description}
                  </p>
                )}
                <div className="mt-4 text-[11px] text-muted-foreground">
                  {countAppsBySpace(state, s.id)} apps
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
      <SpaceDialog
        open={dialog.open}
        editing={dialog.editing}
        onOpenChange={(v) => setDialog({ open: v, editing: v ? dialog.editing : null })}
      />
    </Shell>
  );
}
