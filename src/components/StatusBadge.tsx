import type { Status } from "../data";

const styles: Record<Status, string> = {
  Available: "bg-ok-50 text-ok ring-ok/25",
  Reserved: "bg-warn-50 text-warn ring-warn/25",
  Sold: "bg-sold-50 text-sold ring-sold/25",
};
const dots: Record<Status, string> = { Available: "bg-ok", Reserved: "bg-warn", Sold: "bg-sold" };

export default function StatusBadge({ status, size = "md" }: { status: Status; size?: "sm" | "md" | "lg" }) {
  const pad = size === "lg" ? "px-3.5 py-1.5 text-xs" : size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-display font-semibold uppercase tracking-[0.08em] ring-1 ring-inset ${styles[status]} ${pad}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  );
}
