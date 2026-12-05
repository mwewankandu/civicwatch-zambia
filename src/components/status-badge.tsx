import { Badge } from "@/components/ui/badge";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/types";

const tones: Record<Status, string> = {
  received: "bg-amber-100 text-amber-950",
  under_review: "bg-orange-100 text-orange-950",
  assigned: "bg-sky-100 text-sky-950",
  in_progress: "bg-teal-100 text-teal-950",
  resolved: "bg-emerald-700 text-white",
  rejected: "bg-rose-100 text-rose-950",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge className={cn("h-auto border-transparent py-0.5", tones[status])}>
      {t(`status.${status}`)}
    </Badge>
  );
}
