import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { EmptyState } from "@/components/brainbox/EmptyState";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notificações — BrainBox" }] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  return (
    <Shell crumbs={[{ label: "Home", to: "/" }, { label: "Notificações" }]}>
      <PageHeader
        eyebrow="Inbox"
        title="Notificações"
        description="Alertas e atualizações dos seus Live Apps."
      />
      <EmptyState
        title="Nenhuma notificação"
        description="Quando um Driver detectar novidades — issues, releases, e-mails, comentários — elas aparecem aqui."
      />
    </Shell>
  );
}
