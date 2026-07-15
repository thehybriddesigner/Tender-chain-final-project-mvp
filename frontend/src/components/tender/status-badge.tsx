import * as React from "react";
import { cn } from "@/lib/utils";

export type TenderStatus = "Open" | "UnderEvaluation" | "Finalized" | "Cancelled";

const STATUS_STYLES: Record<TenderStatus, { label: string; className: string }> = {
  Open: {
    label: "Open",
    className: "bg-success/15 text-success-foreground border-success/40",
  },
  UnderEvaluation: {
    label: "Under Evaluation",
    className: "bg-info/15 text-info-foreground border-info/40",
  },
  Finalized: {
    label: "Awarded",
    className: "bg-primary/15 text-primary border-primary/40",
  },
  Cancelled: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

export function StatusBadge({ status, className }: { status: TenderStatus; className?: string }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.Open;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        s.className,
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {s.label}
    </span>
  );
}
