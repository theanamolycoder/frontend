import { useTimeline } from "@/api/hooks";
import { cn } from "@/lib/utils";
import {
  Play, Keyboard, Clipboard, MousePointer2, Wrench, Focus,
  FocusIcon, Zap, LogIn, LogOut, TerminalSquare, Send, Pause, AlertTriangle, CheckCircle2, Loader2,
} from "lucide-react";

const TYPE_ICONS = {
  session_start: LogIn,
  focus_gain: FocusIcon,
  focus_loss: Focus,
  typing: Keyboard,
  compile: Wrench,
  terminal: TerminalSquare,
  paste: Clipboard,
  idle: Pause,
  submit: Send,
};

const SEV_COLOR = {
  info: "text-muted-foreground border-border",
  success: "text-emerald-500 border-emerald-500/30",
  warning: "text-amber-500 border-amber-500/30",
  critical: "text-red-500 border-red-500/40",
};

export default function TimelineTab({ inv }) {
  const q = useTimeline(inv.id);
  const events = q.data || [];

  if (q.isLoading) {
    return (
      <div className="p-10 text-muted-foreground text-[12px] flex items-center gap-2" data-testid="tab-timeline">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading timeline…
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto thin-scroll" data-testid="tab-timeline">
      {/* Header row */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Session · {inv.submissionId}</div>
          <h2 className="text-lg font-medium mt-0.5">Timeline</h2>
        </div>
        <div className="flex items-center gap-2 text-[11.5px] font-mono text-muted-foreground">
          <span className="border border-border px-2 py-1">span · {inv.sessionDuration}</span>
          <span className="border border-border px-2 py-1">events · {events.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Vertical timeline */}
        <div className="col-span-8">
          <div className="relative">
            <div className="absolute left-[7px] top-1 bottom-1 w-px bg-border" />
            <ul className="space-y-3">
              {events.map((e, i) => {
                const Icon = TYPE_ICONS[e.type] || Zap;
                return (
                  <li key={i} className="relative pl-8 group">
                    <div className={cn("absolute left-0 top-1 w-4 h-4 border bg-background flex items-center justify-center",
                      SEV_COLOR[e.severity] || SEV_COLOR.info,
                    )}>
                      <Icon className="w-2.5 h-2.5" />
                    </div>
                    <div className="border border-border bg-card hover:bg-secondary/40 transition-colors p-3 flex items-start gap-3">
                      <span className="font-mono text-[11px] text-muted-foreground w-16 flex-none pt-0.5">{e.t}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] leading-snug">{e.label}</div>
                        {e.detail && <div className="text-[11.5px] font-mono text-muted-foreground mt-0.5">{e.detail}</div>}
                      </div>
                      <span className={cn("text-[9.5px] font-mono uppercase tracking-[0.14em] border px-1.5 py-0.5",
                        SEV_COLOR[e.severity] || SEV_COLOR.info,
                      )}>{e.severity}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Legend + narrative */}
        <div className="col-span-4 space-y-4">
          <div className="border border-border p-4">
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-3">Narrative</div>
            <p className="text-[12.5px] leading-relaxed text-foreground">
              Session begins with 20 minutes of natural authorship — including terminal test runs and iterative typing on queue setup.
              <span className="text-amber-500"> A cluster of 8 focus-losses</span> immediately precedes
              <span className="text-red-500"> Paste #1 (62 lines)</span>, which replaces the BFS loop wholesale.
              Debugging discipline resumes on <span className="text-emerald-500">shortestPath (6 cycles)</span>, then a
              second <span className="text-red-500">19-line paste</span> introduces the reconstruction helper.
              Final edits are minimal.
            </p>
          </div>

          <div className="border border-border">
            <div className="px-4 py-2.5 border-b border-border/60 text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground bg-secondary/30">Legend</div>
            <ul className="p-3 space-y-1.5 text-[11.5px]">
              {[
                { c: "text-emerald-500 border-emerald-500/30", l: "success · exonerating signal" },
                { c: "text-amber-500 border-amber-500/30", l: "warning · session context anomaly" },
                { c: "text-red-500 border-red-500/40", l: "critical · paste / high-severity signal" },
                { c: "text-muted-foreground border-border", l: "info · neutral session event" },
              ].map((row, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className={cn("w-3 h-3 border bg-background", row.c)} />
                  <span>{row.l}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-border p-4 text-[11.5px] leading-relaxed">
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Reading tip</div>
            The teacher&apos;s job here is not to convict on paste events alone. Pastes may be legitimate — pulling in course-provided
            code, IDE snippets, or student&apos;s own prior work. Correlate with <span className="font-mono">USI</span> provenance and
            <span className="font-mono"> BIE</span> post-paste editing.
          </div>
        </div>
      </div>
    </div>
  );
}
