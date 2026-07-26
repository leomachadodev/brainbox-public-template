import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface/30 p-10 text-center">
      <div className="mx-auto max-w-md">
        <h3 className="text-base font-medium tracking-tight text-foreground">
          {title}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        {actionLabel && onAction && (
          <div className="mt-5">
            <Button onClick={onAction} size="sm">
              <Plus className="mr-1.5 h-4 w-4" />
              {actionLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
