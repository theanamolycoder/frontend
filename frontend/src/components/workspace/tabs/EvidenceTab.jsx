import { useMemo, useState } from "react";
import { useEvidence } from "@/api/hooks";
import { useReferenceData } from "@/api/reference";
import { PolarityChip, SeverityBadge, ConfidenceBar, DetectorTag } from "../primitives";
import { relTime, fmtTime } from "@/lib/format";
import { ChevronRight, Filter, Search, Pin, Link2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

function EvidenceCard({ ev, expanded, onToggle }) {
  return (
    <div
      className={cn(
        "border border-border bg-card transition-all",
        ev.polarity === "exonerating" ? "border-l-2 border-l-emerald-500/50" :
        ev.polarity === "incriminating" ? "border-l-2 border-l-red-500/40" : "border-l-2 border-l-border",
      )}
      data-testid={`evidence-${ev.id}`}
    >
      <button
        className="w-full text-left p-4 flex items-start gap-4 hover:bg-secondary/40 transition-colors"
        onClick={onToggle}
      >
        <div className="flex-none">
          <DetectorTag code={ev.subsystem} />
          <div className="mt-1.5 text-[10px] font-mono text-muted-foreground">{fmtTime(ev.timestamp)}</div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <SeverityBadge severity={ev.severity} />
            <PolarityChip polarity={ev.polarity} />
            {ev.correlationGroup && (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-muted-foreground border border-border px-1.5 py-0.5">
                <Link2 className="w-2.5 h-2.5" /> {ev.correlationGroup}
              </span>
            )}
          </div>
          <div className="text-[14px] font-medium leading-snug">{ev.title}</div>
          <div className="text-[12.5px] text-muted-foreground mt-1 leading-relaxed">{ev.summary}</div>
          <div className="mt-3 flex items-center gap-3 text-[10.5px] font-mono text-muted-foreground">
            <span>confidence</span>
            <div className="w-32"><ConfidenceBar value={ev.confidence} accent={ev.polarity === "exonerating" ? "success" : ev.severity === "high" ? "danger" : ev.severity === "medium" ? "warning" : "fg"} /></div>
            <span className="tabular">{Math.round(ev.confidence * 100)}%</span>
          </div>
        </div>
        <ChevronRight className={cn("w-4 h-4 text-muted-foreground mt-1 transition-transform flex-none", expanded && "rotate-90")} />
      </button>
      {expanded && (
        <div className="border-t border-border/60 p-4 bg-secondary/20">
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-2">Explanation</div>
          <p className="text-[12.5px] leading-relaxed">{ev.explanation}</p>
          {ev.metadata && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px] font-mono">
              {Object.entries(ev.metadata).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 border border-border/60 px-2 py-1 bg-background">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="ml-auto tabular truncate">{String(v)}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center gap-2">
            <button className="border border-border px-2 py-1 text-[11px] hover:bg-secondary flex items-center gap-1.5"><Pin className="w-3 h-3" /> Pin</button>
            <button className="border border-border px-2 py-1 text-[11px] hover:bg-secondary">Open in source</button>
            <button className="border border-border px-2 py-1 text-[11px] hover:bg-secondary">Add to notes</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EvidenceTab({ inv }) {
  const q = useEvidence(inv.id);
  const evidence = q.data || [];
  const ref = useReferenceData();
  const DETECTORS = ref.detectorsById;
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [subsystem, setSubsystem] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    let l = evidence.slice();
    if (filter === "incriminating") l = l.filter((e) => e.polarity === "incriminating");
    else if (filter === "counter") l = l.filter((e) => e.polarity === "exonerating");
    if (subsystem !== "all") l = l.filter((e) => e.subsystem === subsystem);
    if (query.trim()) {
      const q = query.toLowerCase();
      l = l.filter((e) => (e.title + " " + e.summary + " " + e.explanation).toLowerCase().includes(q));
    }
    return l;
  }, [evidence, filter, subsystem, query]);

  const groups = useMemo(() => {
    const g = { USI: [], PCRE: [], SCE: [], BIE: [], IFI: [] };
    filtered.forEach((e) => { g[e.subsystem]?.push(e); });
    return g;
  }, [filtered]);

  const totals = useMemo(() => ({
    all: evidence.length,
    incriminating: evidence.filter((e) => e.polarity === "incriminating").length,
    counter: evidence.filter((e) => e.polarity === "exonerating").length,
    neutral: evidence.filter((e) => e.polarity === "neutral").length,
  }), [evidence]);

  return (
    <div className="flex flex-col h-full" data-testid="tab-evidence">
      {/* Toolbar */}
      <div className="border-b border-border px-6 py-3 flex items-center gap-2 flex-none">
        <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mr-2">Evidence</div>
        <div className="flex border border-border">
          {[
            { k: "all", l: `All · ${totals.all}` },
            { k: "incriminating", l: `Incriminating · ${totals.incriminating}` },
            { k: "counter", l: `Counter · ${totals.counter}` },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setFilter(t.k)}
              data-testid={`evidence-filter-${t.k}`}
              className={cn("px-3 py-1.5 text-[12px] border-r border-border last:border-r-0",
                filter === t.k ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/40",
              )}
            >
              {t.l}
            </button>
          ))}
        </div>
        <select value={subsystem} onChange={(e) => setSubsystem(e.target.value)} className="border border-border bg-background px-2 py-1.5 text-[12px] font-mono" data-testid="evidence-subsystem">
          <option value="all">subsystem · all</option>
          {Object.keys(DETECTORS).map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
        <div className="relative ml-auto">
          <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search evidence…"
            className="w-64 bg-background border border-border pl-7 pr-2 py-1.5 text-[12px] focus:outline-none focus:border-blue-500 placeholder:text-muted-foreground"
            data-testid="evidence-search"
          />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto thin-scroll p-6">
        {q.isLoading && (
          <div className="text-muted-foreground text-[12px] flex items-center gap-2 mb-4"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading evidence…</div>
        )}
        {Object.entries(groups).map(([code, list]) => {
          if (list.length === 0) return null;
          const det = DETECTORS[code];
          return (
            <section key={code} className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <DetectorTag code={code} />
                <div className="text-[13px] font-medium">{det?.name || code}</div>
                <div className="text-[11px] text-muted-foreground">{det?.tagline || ""}</div>
                <div className="ml-auto text-[10.5px] font-mono text-muted-foreground">{list.length} evidence</div>
              </div>
              <div className="space-y-2">
                {list.map((ev) => (
                  <EvidenceCard
                    key={ev.id}
                    ev={ev}
                    expanded={expandedId === ev.id}
                    onToggle={() => setExpandedId((x) => (x === ev.id ? null : ev.id))}
                  />
                ))}
              </div>
            </section>
          );
        })}
        {filtered.length === 0 && (
          <div className="border border-dashed border-border p-10 text-center">
            <div className="text-[12px] text-muted-foreground">No evidence matches these filters.</div>
          </div>
        )}
      </div>
    </div>
  );
}
