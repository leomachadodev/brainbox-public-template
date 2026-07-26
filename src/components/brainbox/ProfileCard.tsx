import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

async function resizeToDataUrl(file: File, max = 256): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function ProfileCard() {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) {
        setLoading(false);
        return;
      }
      setEmail(user.email ?? null);
      const { data } = await supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      setDisplayName(data?.display_name ?? "");
      setAvatarUrl(data?.avatar_url ?? null);
      setLoading(false);
    })();
  }, []);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const dataUrl = await resizeToDataUrl(file);
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) throw new Error("Sem sessão");
      const { error: upErr } = await supabase
        .from("profiles")
        .update({ avatar_url: dataUrl })
        .eq("id", uid);
      if (upErr) throw upErr;
      setAvatarUrl(dataUrl);
      window.dispatchEvent(new CustomEvent("brainbox:profile-updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  }

  async function onRemove() {
    setBusy(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) return;
      await supabase.from("profiles").update({ avatar_url: null }).eq("id", uid);
      setAvatarUrl(null);
      window.dispatchEvent(new CustomEvent("brainbox:profile-updated"));
    } finally {
      setBusy(false);
    }
  }

  async function saveName() {
    setBusy(true);
    setError(null);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) return;
      const { error: upErr } = await supabase
        .from("profiles")
        .update({ display_name: displayName || null })
        .eq("id", uid);
      if (upErr) throw upErr;
      window.dispatchEvent(new CustomEvent("brainbox:profile-updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const initials = (displayName || email || "??").slice(0, 2).toUpperCase();

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-4">
        <div className="relative">
          <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent text-lg font-semibold text-background">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            aria-label="Trocar foto"
            className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border border-border bg-surface text-muted-foreground shadow hover:text-foreground"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={onFile}
          />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <div className="text-sm font-medium">Foto de perfil</div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              PNG ou JPG. Redimensionamos para 256px automaticamente.
            </p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} disabled={busy}>
                <Upload className="mr-1.5 h-3.5 w-3.5" /> Enviar foto
              </Button>
              {avatarUrl && (
                <Button size="sm" variant="ghost" onClick={onRemove} disabled={busy}>
                  Remover
                </Button>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs text-muted-foreground">Nome de exibição</label>
            <div className="mt-1 flex gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-surface px-2.5">
                <User className="h-3.5 w-3.5 text-muted-foreground" />
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={email ?? "Seu nome"}
                  className="flex-1 bg-transparent py-1.5 text-sm outline-none"
                />
              </div>
              <Button size="sm" onClick={saveName} disabled={busy}>Salvar</Button>
            </div>
          </div>

          {email && <div className="text-xs text-muted-foreground">{email}</div>}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </div>
    </div>
  );
}
