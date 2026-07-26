import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { EmptyState } from "@/components/brainbox/EmptyState";
import { Button } from "@/components/ui/button";
import { clearHistory, useBrainBox } from "@/lib/brainbox-store";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "Histórico — BrainBox" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const state = useBrainBox();
  return (
    <Shell crumbs={[{ label: "Home", to: "/" }, { label: "Histórico" }]}>
      <PageHeader
        eyebrow="Recentes"
        title="Histórico"
        description="Últimas telas visitadas no BrainBox."
        actions={
          state.history.length > 0 ? (
            <Button size="sm" variant="ghost" onClick={() => clearHistory()}>
              Limpar
            </Button>
          ) : undefined
        }
      />
      {state.history.length === 0 ? (
        <EmptyState
          title="Sem histórico"
          description="Navegue por Spaces, Heroes e Live Apps para popular esta lista."
        />
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {state.history.map((h) => (
            <li
              key={h.path + h.at}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <span className="truncate">{h.label}</span>
              <span className="text-xs text-muted-foreground">{h.path}</span>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}
