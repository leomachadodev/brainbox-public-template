import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell, PageHeader } from "@/components/brainbox/Shell";
import { Button } from "@/components/ui/button";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
import { ProfileCard } from "@/components/brainbox/ProfileCard";
import { connectAppUser } from "@/integrations/lovable/appUserConnectorClient";
import {
  startGmailConnect,
  saveGmailConnection,
  disconnectGmail,
  getGmailStatus,
} from "@/lib/gmail.functions";

const GATEWAY_BASE_URL = "https://connector-gateway.lovable.dev";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Configurações — BrainBox" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <Shell crumbs={[{ label: "Home", to: "/" }, { label: "Configurações" }]}>
      <PageHeader
        eyebrow="Sistema"
        title="Configurações"
        description="Preferências do BrainBox e contas conectadas."
      />
      <section className="mb-8">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Perfil
        </h2>
        <ProfileCard />
      </section>
      <section>
        <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Contas conectadas
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <GmailConnectionCard />
        </div>
      </section>
    </Shell>
  );
}

function GmailConnectionCard() {
  const [connected, setConnected] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getGmailStatus()
      .then((r) => setConnected(r.connected))
      .catch(() => setConnected(false));
  }, []);

  const onConnect = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await connectAppUser({
        connectorId: "google_mail",
        gatewayBaseUrl: GATEWAY_BASE_URL,
        start: (targetOrigin) => startGmailConnect({ data: targetOrigin }),
      });
      if (!result.success) {
        setError(result.error ?? "Falha ao conectar");
        return;
      }
      if (result.connectionAPIKey) {
        await saveGmailConnection({ data: { connectionAPIKey: result.connectionAPIKey } });
        setConnected(true);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
    } finally {
      setBusy(false);
    }
  };

  const onDisconnect = async () => {
    setBusy(true);
    try {
      await disconnectGmail();
      setConnected(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-surface-2">
          <Mail className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="text-sm font-medium">Gmail</div>
            {connected && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> conectado
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Conecte sua conta para ver e-mails não lidos vivos nos cards do Gmail.
          </p>
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          <div className="mt-4">
            {connected === null ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : connected ? (
              <Button size="sm" variant="outline" onClick={onDisconnect} disabled={busy}>
                Desconectar
              </Button>
            ) : (
              <Button size="sm" onClick={onConnect} disabled={busy}>
                {busy ? "Conectando…" : "Conectar Gmail"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
