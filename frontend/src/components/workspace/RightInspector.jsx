import { useState } from "react";
import { UserCircle2, Activity, ShieldCheck, AlertTriangle, Clock, GaugeCircle } from "lucide-react";
import { useDetectorRuntime } from "@/api/hooks";
import { useReferenceData } from "@/api/reference";
import { ConfidenceBar, RiskPill, DetectorTag } from "./primitives";
import { cn } from "@/lib/utils";

function Panel({ title, icon: Icon, children, sub, testId }) {
  return (
    <div className="border-b border-border" data-testid={testId}>
      <div className="px-4 py-2.5 flex items-center gap-2 border-b border-border/60 bg-secondary/30">
        {Icon && <Icon className="w-3.5 h-3.5 text-muted-foreground" />}
        <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium">{title}</span>
        {sub && <span className="ml-auto text-[10.5px] font-mono text-muted-foreground">{sub}</span>}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

// A minimal DNA-strip: multi-color bars visualising past submissions signal profile
function StudentDNA({ student }) {
  const bars = Array.from({ length: 30 }).map((_, i) => {
    const seed = (student.id.charCodeAt(i % student.id.length) + i * 7) % 100;
    const risk = seed < (student.riskProfile === "clean" ? 8 : student.riskProfile === "watchlist" ? 30 : 55);
    return { risk, seed };
  });
  return (
    <div className="flex items-end gap-[2px] h-8">
      {bars.map((b, i) => (
        <div
          key={i}
          className={cn("flex-1", b.risk ? "bg-red-500/70" : "bg-emerald-500/70")}
          style={{ height: `${20 + (b.seed % 60)}%` }}
        />
      ))}
    </div>
  );
}

export default function RightInspector({ inv }) {
  const ref = useReferenceData();
  const student = ref.studentsById[inv.studentId];
  const rtQ = useDetectorRuntime(inv.id);
  const runtimes = rtQ.data || {};
  const [decision, setDecision] = useState({ verdict: "", reason: "", notes: "" });

  if (!student) {
    return <aside className="w-[360px] flex-none h-full border-l border-border bg-background" />;
  }

  return (
    <aside
      className="w-[360px] flex-none h-full border-l border-border overflow-y-auto thin-scroll bg-background"
      data-testid="right-inspector"
    >
      {/* Student profile */}
      <Panel title="Student" icon={UserCircle2} testId="inspector-student">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-11 h-11 border border-border bg-secondary flex items-center justify-center font-mono text-[13px]">
            {student.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-medium">{student.name}</div>
            <div className="text-[11px] font-mono text-muted-foreground">{student.number} · {student.year}</div>
            <div className="text-[11px] text-muted-foreground">{student.cohort}</div>
          </div>
          <RiskPill risk={student.riskProfile === "clean" ? "low" : student.riskProfile === "watchlist" ? "medium" : "high"} />
        </div>
        <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-[11.5px]">
          <div>
            <div className="text-muted-foreground text-[10px] uppercase tracking-[0.14em]">Submissions</div>
            <div className="font-mono tabular">{student.submissions}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-[10px] uppercase tracking-[0.14em]">Prior investigations</div>
            <div className="font-mono tabular">{student.priorInvestigations}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-[10px] uppercase tracking-[0.14em]">Avg session</div>
            <div className="font-mono">{student.avgSession}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-[10px] uppercase tracking-[0.14em]">Typical hrs</div>
            <div className="font-mono">{student.tz}</div>
          </div>
        </div>
        <div className="mt-4">
          <div className="text-muted-foreground text-[10px] uppercase tracking-[0.14em] mb-2">Signal DNA · last 30 submissions</div>
          <StudentDNA student={student} />
          <div className="flex items-center justify-between mt-1 text-[10px] font-mono text-muted-foreground">
            <span>← older</span>
            <span>recent →</span>
          </div>
        </div>
      </Panel>

      {/* Session health */}
      <Panel title="Session health" icon={Activity} sub={inv.sessionDuration} testId="inspector-session">
        <div className="grid grid-cols-3 gap-3">
          <MetricBox label="Duration" value={inv.sessionDuration} tone="normal" />
          <MetricBox label="LOC" value={inv.linesOfCode} tone="normal" />
          <MetricBox label="Rhythm" value={student.rhythm} tone={student.rhythm === "consistent" ? "good" : "warn"} />
        </div>
        <div className="mt-4 space-y-3">
          <BarRow label="Typing cadence" value={0.62} tone="good" hint="within baseline ±8%" />
          <BarRow label="Debug discipline" value={0.28} tone="warn" hint="below cohort median" />
          <BarRow label="Focus stability" value={0.34} tone="warn" hint="14 focus-losses this session" />
          <BarRow label="Paste frequency" value={0.86} tone="bad" hint="2 large external pastes" />
        </div>
      </Panel>

      {/* Detector health */}
      <Panel title="Detector fleet" icon={GaugeCircle} sub={`${Object.keys(runtimes).length}/5 reporting`} testId="inspector-detectors">
        <div className="space-y-2">
          {ref.detectors.map((d) => {
            const code = d.id;
            const rt = runtimes[code];
            const active = !!rt;
            return (
              <div key={code} className="border border-border p-2.5">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <DetectorTag code={code} className="!py-0" />
                    <span className={cn("w-1.5 h-1.5", d.healthy && active ? "bg-emerald-500" : active ? "bg-amber-500" : "bg-muted-foreground")} />
                    <span className="text-[10.5px] font-mono text-muted-foreground">v{d.version}</span>
                  </div>
                  <span className="text-[10.5px] font-mono text-muted-foreground">{rt ? `${rt.latencyMs}ms` : "—"}</span>
                </div>
                <div className="text-[11px] text-muted-foreground leading-snug">{d.tagline}</div>
                {rt && (
                  <div className="mt-2 grid grid-cols-3 gap-2 text-[10.5px] font-mono">
                    <div><span className="text-muted-foreground">ev</span> <span className="tabular">{rt.evidenceProduced}</span></div>
                    <div><span className="text-muted-foreground">conf</span> <span className="tabular">{Math.round(rt.confidence * 100)}%</span></div>
                    <div className={rt.warnings.length ? "text-amber-500" : "text-emerald-500"}>
                      {rt.warnings.length ? `${rt.warnings.length} warn` : "ok"}
                    </div>
                  </div>
                )}
                {rt?.warnings?.length > 0 && (
                  <div className="mt-2 flex items-start gap-1.5 text-[10.5px] text-amber-500">
                    <AlertTriangle className="w-3 h-3 mt-0.5 flex-none" />
                    <span>{rt.warnings[0]}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Decision quick workspace (compact) */}
      <Panel title="Decision" icon={ShieldCheck} testId="inspector-decision">
        <div className="text-[11px] text-muted-foreground mb-3 leading-relaxed">
          Every verdict is signed, timestamped, and reversible. Use the Decision tab for the full workspace.
        </div>
        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { v: "approve", label: "Approve", tone: "emerald" },
            { v: "escalate", label: "Escalate", tone: "amber" },
            { v: "dismiss", label: "Dismiss", tone: "muted" },
            { v: "override", label: "Override", tone: "red" },
          ].map((b) => (
            <button
              key={b.v}
              onClick={() => setDecision((d) => ({ ...d, verdict: b.v }))}
              data-testid={`inspector-verdict-${b.v}`}
              className={cn(
                "border px-2 py-1.5 text-[12px] font-medium transition-colors",
                decision.verdict === b.v
                  ? b.tone === "emerald" ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500" :
                    b.tone === "amber" ? "bg-amber-500/15 border-amber-500/40 text-amber-500" :
                    b.tone === "red" ? "bg-red-500/15 border-red-500/40 text-red-500" :
                    "bg-secondary border-border text-foreground"
                  : "border-border text-foreground hover:bg-secondary",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
        <textarea
          value={decision.reason}
          onChange={(e) => setDecision((d) => ({ ...d, reason: e.target.value }))}
          placeholder="Brief reason (visible on audit trail)…"
          rows={3}
          className="w-full bg-secondary/40 border border-border p-2 text-[12px] focus:outline-none focus:border-blue-500 placeholder:text-muted-foreground"
        />
        <button className="mt-2 w-full bg-foreground text-background py-2 text-[12.5px] font-medium hover:opacity-90" data-testid="inspector-record-decision">
          Record decision (⏎)
        </button>
      </Panel>
    </aside>
  );
}

function MetricBox({ label, value, tone = "normal" }) {
  const color = tone === "good" ? "text-emerald-500" : tone === "warn" ? "text-amber-500" : tone === "bad" ? "text-red-500" : "";
  return (
    <div className="border border-border p-2">
      <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</div>
      <div className={cn("text-[15px] font-mono tabular", color)}>{value}</div>
    </div>
  );
}

function BarRow({ label, value, tone = "good", hint }) {
  const accent = tone === "good" ? "success" : tone === "warn" ? "warning" : "danger";
  return (
    <div>
      <div className="flex items-center justify-between text-[11.5px] mb-1">
        <span>{label}</span>
        <span className="font-mono text-muted-foreground">{Math.round(value * 100)}%</span>
      </div>
      <ConfidenceBar value={value} accent={accent} />
      {hint && <div className="text-[10.5px] text-muted-foreground mt-1">{hint}</div>}
    </div>
  );
}
