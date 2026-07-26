import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MoreHorizontal, Pencil, Copy, Star, Archive, Trash2, ArrowRightLeft } from "lucide-react";

export interface EntityMenuAction {
  onOpen?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onMove?: () => void;
  onToggleFavorite?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  isFavorite?: boolean;
  labelDelete?: string;
}

export function EntityMenu(props: EntityMenuAction) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Menu"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-surface-2 hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onClick={(e) => e.stopPropagation()}
          className="w-44"
        >
          {props.onEdit && (
            <DropdownMenuItem onSelect={props.onEdit}>
              <Pencil className="mr-2 h-3.5 w-3.5" /> Editar
            </DropdownMenuItem>
          )}
          {props.onDuplicate && (
            <DropdownMenuItem onSelect={props.onDuplicate}>
              <Copy className="mr-2 h-3.5 w-3.5" /> Duplicar
            </DropdownMenuItem>
          )}
          {props.onMove && (
            <DropdownMenuItem onSelect={props.onMove}>
              <ArrowRightLeft className="mr-2 h-3.5 w-3.5" /> Mover
            </DropdownMenuItem>
          )}
          {props.onToggleFavorite && (
            <DropdownMenuItem onSelect={props.onToggleFavorite}>
              <Star
                className={`mr-2 h-3.5 w-3.5 ${props.isFavorite ? "fill-current" : ""}`}
              />{" "}
              {props.isFavorite ? "Desfavoritar" : "Favoritar"}
            </DropdownMenuItem>
          )}
          {props.onArchive && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={props.onArchive}>
                <Archive className="mr-2 h-3.5 w-3.5" /> Arquivar
              </DropdownMenuItem>
            </>
          )}
          {props.onDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setConfirmOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Excluir
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir permanentemente?</AlertDialogTitle>
            <AlertDialogDescription>
              {props.labelDelete ??
                "Esta ação não pode ser desfeita. O item e todo o conteúdo aninhado serão removidos."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                props.onDelete?.();
                setConfirmOpen(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
