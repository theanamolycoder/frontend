// Small reusable primitives for the workspace
import { cn } from "@/lib/utils";

export function SeverityBadge({ severity = "low", small = false, className = "" }) {
  const map = {
    high: "bg-red-500/10 text-red-500 border-red-500/25",
    medium: "bg-amber-500/10 text-amber-500 border-amber-500/25",
    low: "bg-emerald-500/10 text-emerald-500 border-emerald-500/25",
    critical: "bg-red-500/15 text-red-500 border-red-500/40",
    info: "bg-blue-500/10 text-blue-500 border-blue-500/25",
    counter: "bg-emerald-500/10 text-emerald-500 border-emerald-500/25",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center border font-mono uppercase tracking-[0.14em]",
        small ? "text-[9.5px] px-1 py-[1px]" : "text-[10.5px] px-1.5 py-0.5",
        map[severity] || map.low,
        className,
      )}
    >
      {severity}
    </span>
  );
}

export function PolarityChip({ polarity, small = false }) {
  const styles =
    polarity === "incriminating"
      ? "bg-red-500/10 text-red-500 border-red-500/25"
      : polarity === "exonerating"
      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/25"
      : "bg-secondary text-muted-foreground border-border";
  const label = polarity === "incriminating" ? "incriminating" : polarity === "exonerating" ? "counter-evidence" : "neutral";
  return (
    <span className={cn("inline-flex items-center border font-mono uppercase tracking-[0.14em]", small ? "text-[9.5px] px-1 py-[1px]" : "text-[10.5px] px-1.5 py-0.5", styles)}>
      {label}
    </span>
  );
}

export function ConfidenceBar({ value = 0, className = "", accent = "primary" }) {
  const c = Math.max(0, Math.min(1, value));
  const colorMap = {
    primary: "bg-blue-500",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    danger: "bg-red-500",
    fg: "bg-foreground",
  };
  return (
    <div className={cn("relative h-1 w-full bg-secondary overflow-hidden", className)}>
      <div className={cn("absolute top-0 left-0 h-full transition-all", colorMap[accent] || colorMap.primary)} style={{ width: `${c * 100}%` }} />
    </div>
  );
}

export function RiskPill({ risk = "medium", className = "" }) {
  const map = {
    critical: "text-red-500 border-red-500/40 bg-red-500/10",
    high: "text-red-500 border-red-500/25 bg-red-500/5",
    medium: "text-amber-500 border-amber-500/25 bg-amber-500/5",
    low: "text-emerald-500 border-emerald-500/25 bg-emerald-500/5",
    benign: "text-emerald-500 border-emerald-500/25 bg-emerald-500/5",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 border px-1.5 py-0.5 text-[10.5px] font-mono uppercase tracking-[0.14em]", map[risk] || map.medium, className)}>
      <span className={cn("w-1.5 h-1.5", risk === "low" || risk === "benign" ? "bg-emerald-500" : risk === "medium" ? "bg-amber-500" : "bg-red-500")} />
      {risk}
    </span>
  );
}

export function StatusDot({ status = "open" }) {
  const map = {
    open: { color: "bg-blue-500", label: "open" },
    in_review: { color: "bg-amber-500", label: "in review" },
    decided: { color: "bg-emerald-500", label: "decided" },
    dismissed: { color: "bg-muted-foreground", label: "dismissed" },
    escalated: { color: "bg-red-500", label: "escalated" },
  };
  const s = map[status] || map.open;
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground uppercase tracking-[0.12em]">
      <span className={cn("w-1.5 h-1.5", s.color)} />
      {s.label}
    </span>
  );
}

export function DetectorTag({ code, className = "" }) {
  return (
    <span className={cn("inline-flex items-center font-mono text-[10.5px] uppercase tracking-[0.14em] border border-border px-1.5 py-0.5 bg-secondary text-foreground", className)}>
      {code}
    </span>
  );
}

export function PrioIndicator({ priority = "p2" }) {
  const map = { p0: "text-red-500", p1: "text-amber-500", p2: "text-blue-500", p3: "text-muted-foreground" };
  return <span className={cn("font-mono text-[11px] uppercase", map[priority])}>{priority}</span>;
}

export function EvidenceHealthChip({ health = "partial" }) {
  const map = {
    strong: { c: "text-emerald-500 border-emerald-500/25", d: "strong" },
    partial: { c: "text-amber-500 border-amber-500/25", d: "partial" },
    contradicted: { c: "text-red-500 border-red-500/25", d: "contradicted" },
  };
  const s = map[health] || map.partial;
  return (
    <span className={cn("inline-flex items-center border px-1.5 py-0.5 text-[10.5px] font-mono uppercase tracking-[0.14em]", s.c)}>
      evidence · {s.d}
    </span>
  );
}

// Micro-sparkline for queue rows (SVG based on numbers array 0-1)
export function Sparkline({ points = [], width = 60, height = 18, color = "currentColor" }) {
  if (!points.length) return null;
  const step = width / (points.length - 1 || 1);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(2)} ${(height - p * height).toFixed(2)}`)
    .join(" ");
  return (
    <svg width={width} height={height} className="text-muted-foreground">
      <path d={path} fill="none" stroke={color} strokeWidth="1" />
    </svg>
  );
}
