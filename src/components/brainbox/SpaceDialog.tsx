import { useEffect, useState } from "react";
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
import type { Space } from "@/lib/brainbox-store";
import { createSpace, updateSpace } from "@/lib/brainbox-store";

const PALETTE = [
  "oklch(0.72 0.18 300)",
  "oklch(0.72 0.15 220)",
  "oklch(0.72 0.13 150)",
  "oklch(0.72 0.16 60)",
  "oklch(0.7 0.19 20)",
  "oklch(0.72 0.1 200)",
  "oklch(0.72 0.12 340)",
  "oklch(0.72 0.14 100)",
];

export function SpaceDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing?: Space | null;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [accent, setAccent] = useState(PALETTE[0]);
  const [coverUrl, setCoverUrl] = useState("");

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? "");
      setDescription(editing?.description ?? "");
      setAccent(editing?.accent ?? PALETTE[0]);
      setCoverUrl(editing?.coverUrl ?? "");
    }
  }, [open, editing]);

  const submit = () => {
    if (!name.trim()) return;
    if (editing) {
      updateSpace(editing.id, {
        name,
        description,
        accent,
        coverUrl: coverUrl.trim() || undefined,
      });
    } else {
      createSpace({ name, description, accent, coverUrl });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Editar Space" : "Novo Space"}</DialogTitle>
          <DialogDescription>
            Um Space é um contexto de trabalho contendo Live Apps.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="sp-name">Nome</Label>
            <Input
              id="sp-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Desenvolvimento"
              autoFocus
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="sp-desc">Descrição</Label>
            <Textarea
              id="sp-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="sp-cover">Imagem de capa</Label>
            <div className="flex items-center gap-2">
              <Input
                id="sp-cover"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="Cole uma URL ou faça upload"
                className="flex-1"
              />
              <input
                id="sp-cover-file"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setCoverUrl(String(r.result));
                  r.readAsDataURL(f);
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => document.getElementById("sp-cover-file")?.click()}
              >
                Upload
              </Button>
            </div>
            {coverUrl.trim() && (
              <img
                src={coverUrl}
                alt=""
                className="mt-2 h-24 w-full rounded-md border border-border object-cover"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
            )}
          </div>

          <div className="grid gap-1.5">
            <Label>Cor</Label>
            <div className="flex flex-wrap gap-2">
              {PALETTE.map((c) => (
                <button
                  type="button"
                  key={c}
                  aria-label={c}
                  onClick={() => setAccent(c)}
                  className={`h-7 w-7 rounded-full border transition-transform ${
                    accent === c
                      ? "border-foreground scale-110"
                      : "border-border hover:scale-105"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={submit} disabled={!name.trim()}>
            {editing ? "Salvar" : "Criar Space"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
