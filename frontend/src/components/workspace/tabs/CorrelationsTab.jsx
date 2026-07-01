import { useState } from "react";
import { useCorrelations, useConflicts, useEvidence } from "@/api/hooks";
import { PolarityChip, ConfidenceBar, DetectorTag, SeverityBadge } from "../primitives";
import { ArrowLeftRight, Sparkle, Sparkles, ShieldQuestion, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CorrelationsTab({ inv }) {
  const cq = useCorrelations(inv.id);
  const conflictQ = useConflicts(inv.id);
  const evQ = useEvidence(inv.id);
  const groups = cq.data || [];
  const conflicts = conflictQ.data || [];
  const evidence = evQ.data || [];
  const evById = Object.fromEntries(evidence.map((e) => [e.id, e]));
  const [expanded, setExpanded] = useState(null);

  if (cq.isLoading || conflictQ.isLoading || evQ.isLoading) {
    return <div className="p-10 text-muted-foreground text-[12px] flex items-center gap-2" data-testid="tab-correlations"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading correlations…</div>;
  }

  const incriminating = groups.filter((g) => g.polarity === "incriminating");
  const exonerating = groups.filter((g) => g.polarity === "exonerating");

  return (
    <div className="p-6 h-full overflow-y-auto thin-scroll" data-testid="tab-correlations">
      {/* Header */}
      <div className="mb-6">
        <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Reasoning</div>
        <h2 className="text-lg font-medium mt-0.5">Correlation groups, conflicts, and counter-evidence</h2>
      </div>

      {/* Two-column: incriminating vs exonerating */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <Column
          title="Incriminating groups"
          count={incriminating.length}
          tone="danger"
        >
          {incriminating.map((g) => (
            <CorrelationCard key={g.id} group={g} evById={evById} expanded={expanded === g.id} onToggle={() => setExpanded((x) => (x === g.id ? null : g.id))} />
          ))}
        </Column>
        <Column
          title="Counter-evidence groups"
          count={exonerating.length}
          tone="success"
        >
          {exonerating.map((g) => (
            <CorrelationCard key={g.id} group={g} evById={evById} expanded={expanded === g.id} onToggle={() => setExpanded((x) => (x === g.id ? null : g.id))} />
          ))}
        </Column>
      </div>

      {/* Conflicts */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <ShieldQuestion className="w-4 h-4 text-amber-500" />
          <div className="text-[15px] font-medium">Conflicts <span className="text-muted-foreground text-[12px] font-mono">({conflicts.length})</span></div>
          <div className="text-[11px] text-muted-foreground ml-3">Signals that contradict — never hidden.</div>
        </div>
        <div className="space-y-3">
          {conflicts.length === 0 ? (
            <div className="border border-dashed border-border p-6 text-[12px] text-muted-foreground">No detector conflicts for this case.</div>
          ) : conflicts.map((c) => {
            const l = evById[c.leftEvidenceId];
            const r = evById[c.rightEvidenceId];
            return (
              <div key={c.id} className="border border-amber-500/30 bg-amber-500/[0.03] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-amber-500" />
                  <div className="text-[14px] font-medium">{c.title}</div>
                  <span className="ml-auto text-[10.5px] font-mono uppercase tracking-widest border border-amber-500/40 text-amber-500 px-1.5 py-0.5">{c.resolution}</span>
                </div>
                <p className="text-[12.5px] text-muted-foreground mb-3">{c.description}</p>
                <div className="grid grid-cols-2 gap-3">
                  <ConflictSide ev={l} side="incriminating" />
                  <ConflictSide ev={r} side="exonerating" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Case reasoning bottom */}
      <div className="mt-8 border border-border p-5">
        <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Case reasoning</div>
        <p className="text-[13px] leading-relaxed">
          Two correlation groups strongly implicate — a paste-similarity chain (0.86) and session context anomalies (0.61).
          A third group of comparable strength (0.78) supports independent authorship, evidenced by natural typing on the queue setup,
          four pre-paste terminal runs, and iterative debugging of shortestPath. One conflict remains unresolved and is region-dependent.
          <span className="text-foreground"> Recommendation is not automated. This case remains open for teacher decision.</span>
        </p>
      </div>
    </div>
  );
}

function Column({ title, count, tone, children }) {
  const color = tone === "danger" ? "text-red-500" : tone === "success" ? "text-emerald-500" : "text-foreground";
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        {tone === "danger" ? <Sparkle className={cn("w-4 h-4", color)} /> : <Sparkles className={cn("w-4 h-4", color)} />}
        <div className="text-[14px] font-medium">{title}</div>
        <span className="font-mono text-[11px] text-muted-foreground">({count})</span>
      </div>
      <div className="space-y-3">
        {children}
        {count === 0 && (
          <div className="border border-dashed border-border p-4 text-[11.5px] text-muted-foreground">No groups.</div>
        )}
      </div>
    </div>
  );
}

function CorrelationCard({ group, evById, expanded, onToggle }) {
  const border = group.polarity === "incriminating" ? "border-l-red-500/50" : "border-l-emerald-500/50";
  return (
    <div className={cn("border border-border border-l-2 bg-card", border)} data-testid={`correlation-${group.id}`}>
      <button className="w-full text-left p-4 flex items-start gap-3 hover:bg-secondary/40" onClick={onToggle}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <PolarityChip polarity={group.polarity} />
            <span className="text-[10.5px] font-mono text-muted-foreground">{group.id}</span>
          </div>
          <div className="text-[14px] font-medium">{group.name}</div>
          <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">{group.narrative}</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="text-[10.5px] font-mono text-muted-foreground">strength</div>
            <div className="w-32">
              <ConfidenceBar value={group.strength} accent={group.polarity === "exonerating" ? "success" : "danger"} />
            </div>
            <div className="text-[11.5px] font-mono tabular">{Math.round(group.strength * 100)}%</div>
            <div className="ml-3 flex items-center gap-1">
              {group.subsystems.map((s) => <DetectorTag key={s} code={s} className="!py-0 !px-1 !text-[9.5px]" />)}
            </div>
          </div>
        </div>
        <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform", expanded && "rotate-90")} />
      </button>
      {expanded && (
        <div className="border-t border-border/60 p-4 bg-secondary/20 space-y-2">
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-1">Contributing evidence · {group.evidenceIds.length}</div>
          {group.evidenceIds.map((id) => {
            const ev = evById[id];
            if (!ev) return null;
            return (
              <div key={id} className="border border-border p-2 flex items-start gap-3 bg-background">
                <DetectorTag code={ev.subsystem} className="!py-0 !px-1 !text-[9.5px]" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={ev.severity} small />
                    <span className="text-[12.5px]">{ev.title}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{ev.summary}</div>
                </div>
                <div className="text-[10.5px] font-mono tabular text-muted-foreground">{Math.round(ev.confidence * 100)}%</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ConflictSide({ ev, side }) {
  if (!ev) return null;
  const tone = side === "incriminating" ? "border-red-500/30" : "border-emerald-500/30";
  return (
    <div className={cn("border p-3 bg-background", tone)}>
      <div className="flex items-center gap-2 mb-1">
        <DetectorTag code={ev.subsystem} className="!py-0 !px-1 !text-[9.5px]" />
        <PolarityChip polarity={ev.polarity} small />
      </div>
      <div className="text-[13px] font-medium">{ev.title}</div>
      <div className="text-[11px] text-muted-foreground mt-1">{ev.summary}</div>
    </div>
  );
}
