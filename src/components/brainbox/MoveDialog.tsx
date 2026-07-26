import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  moveApp,
  selectSpaces,
  useBrainBox,
  type LiveApp,
  type Space,
} from "@/lib/brainbox-store";

interface MoveDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  app?: LiveApp | null;
}

export function MoveDialog({ open, onOpenChange, app }: MoveDialogProps) {
  const state = useBrainBox();
  const spaces: Space[] = selectSpaces(state);
  const [spaceId, setSpaceId] = useState<string>("");

  useEffect(() => {
    if (open && app) setSpaceId(app.spaceId);
  }, [open, app]);

  const submit = () => {
    if (app && spaceId) moveApp(app.id, spaceId);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mover Live App</DialogTitle>
          <DialogDescription>
            Escolha o Space de destino. Nada é excluído — apenas movido.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label>Space</Label>
            <Select value={spaceId} onValueChange={setSpaceId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecionar Space" />
              </SelectTrigger>
              <SelectContent>
                {spaces.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={submit} disabled={!spaceId}>
            Mover
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
