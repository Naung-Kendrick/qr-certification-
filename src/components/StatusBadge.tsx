import { CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import type { ApprovalStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: ApprovalStatus;
  size?: "sm" | "md";
}

const STYLES: Record<
  ApprovalStatus,
  {
    label: string;
    classes: string;
    Icon: typeof CheckCircle2;
  }
> = {
  approved: {
    label: "Approved",
    classes: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
    Icon: Clock,
  },
  revoked: {
    label: "Revoked",
    classes: "bg-rose-50 text-rose-800 border-rose-200",
    Icon: ShieldAlert,
  },
};

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const { label, classes, Icon } = STYLES[status] ?? STYLES.pending;
  const padding =
    size === "md" ? "px-3 py-1 text-xs" : "px-2.5 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${padding} ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
