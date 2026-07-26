import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  LIVE_APP_TYPES,
  LIVE_APP_TYPE_LABELS,
  createApp,
  updateApp,
  type LiveApp,
  type LiveAppType,
} from "@/lib/brainbox-store";
import { fetchGithubRepoMeta, parseGithubUrl } from "@/lib/github-meta";

export function AppDialog({
  open,
  onOpenChange,
  spaceId,
  editing,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  spaceId: string;
  editing?: LiveApp | null;
}) {
  const [step, setStep] = useState<"type" | "details">("type");
  const [type, setType] = useState<LiveAppType>("url");
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [icon, setIcon] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  useEffect(() => {
    if (open) {
      if (editing) {
        setStep("details");
        setType(editing.type);
        setName(editing.name);
        setUrl(editing.url ?? "");
        setDescription(editing.description ?? "");
        setImage(editing.image ?? "");
        setIcon(editing.icon ?? "");
        setTagsInput(editing.tags.join(", "));
      } else {
        setStep("type");
        setType("url");
        setName("");
        setUrl("");
        setDescription("");
        setImage("");
        setIcon("");
        setTagsInput("");
      }
    }
  }, [open, editing]);

  const tags = useMemo(
    () =>
      tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsInput],
  );

  useEffect(() => {
    if (type !== "github") return;
    const parsed = parseGithubUrl(url);
    if (!parsed) return;
    let cancelled = false;
    fetchGithubRepoMeta(url).then((meta) => {
      if (cancelled || !meta) return;
      setName((n) => (n.trim() ? n : meta.fullName));
      setDescription((d) => (d.trim() ? d : meta.description ?? ""));
      setImage((i) => (i.trim() ? i : meta.ownerAvatarUrl));
    });
    return () => {
      cancelled = true;
    };
  }, [url, type]);

  const submit = () => {
    if (!name.trim()) return;
    if (editing) {
      updateApp(editing.id, { type, name, url, description, image, icon, tags });
    } else {
      createApp({ spaceId, type, name, url, description, image, icon, tags });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar Live App" : step === "type" ? "Novo Live App" : `Novo · ${LIVE_APP_TYPE_LABELS[type]}`}
          </DialogTitle>
          <DialogDescription>
            {step === "type"
              ? "Selecione o tipo do recurso. Cada tipo terá um Driver dedicado no futuro."
              : "Preencha os dados básicos. Você pode ajustar depois."}
          </DialogDescription>
        </DialogHeader>

        {step === "type" && !editing ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {LIVE_APP_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setStep("details");
                }}
                className="flex flex-col items-start gap-1 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-border-strong hover:bg-surface-2"
              >
                <span className="text-sm font-medium text-foreground">
                  {LIVE_APP_TYPE_LABELS[t]}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  {t}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="ap-name">Nome</Label>
              <Input
                id="ap-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="ap-url">URL (opcional)</Label>
              <Input
                id="ap-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://…"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="ap-desc">Descrição</Label>
              <Textarea
                id="ap-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="ap-icon">Ícone (emoji)</Label>
                <Input
                  id="ap-icon"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  placeholder="🧠"
                  maxLength={4}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ap-image">Imagem (URL)</Label>
                <Input
                  id="ap-image"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="ap-tags">Tags</Label>
              <Input
                id="ap-tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="separadas por vírgula"
              />
            </div>
          </div>
        )}

        {step === "details" && (
          <DialogFooter>
            {!editing && (
              <Button variant="ghost" onClick={() => setStep("type")}>
                Voltar
              </Button>
            )}
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={submit} disabled={!name.trim()}>
              {editing ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
