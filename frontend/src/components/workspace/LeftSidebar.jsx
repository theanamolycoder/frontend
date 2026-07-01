import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search, Filter, Inbox, Flame, Scale, Clipboard, Archive, TriangleAlert,
  Users, BookOpen, BarChart3, Settings as SettingsIcon, Pin, ChevronDown,
} from "lucide-react";
import { INVESTIGATIONS, getStudent } from "@/data/mockInvestigations";
import { SAVED_VIEWS } from "@/data/mockCore";
import { RiskPill, PrioIndicator, Sparkline, DetectorTag } from "./primitives";
import { relTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  inbox: Inbox, flame: Flame, scale: Scale, clipboard: Clipboard, archive: Archive, "triangle-alert": TriangleAlert,
};

function QueueRow({ inv, active, onOpen }) {
  const student = getStudent(inv.studentId);
  // synthesize a mini rhythm sparkline from numeric props
  const spark = useMemo(() => {
    const seed = inv.id.charCodeAt(inv.id.length - 1);
    return Array.from({ length: 14 }, (_, i) => 0.2 + Math.abs(Math.sin(seed + i * 0.6)) * 0.75);
  }, [inv.id]);
  return (
    <button
      onClick={onOpen}
      data-testid={`queue-row-${inv.id}`}
      className={cn(
        "w-full text-left px-3 py-3 border-l-2 border-transparent hover:bg-secondary/60 transition-colors flex flex-col gap-1.5",
        active && "bg-secondary/70 border-l-blue-500",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <PrioIndicator priority={inv.priority} />
          <span className="font-mono text-[11px] text-muted-foreground truncate">{inv.id}</span>
          {inv.pinned && <Pin className="w-3 h-3 text-amber-500" />}
        </div>
        <RiskPill risk={inv.risk} />
      </div>
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-6 h-6 border border-border bg-secondary flex items-center justify-center font-mono text-[10.5px] flex-none">
          {student?.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] truncate">{student?.name}</div>
          <div className="text-[10.5px] font-mono text-muted-foreground truncate">{inv.submissionId}</div>
        </div>
      </div>
      <div className="flex items-center justify-between text-[10.5px] font-mono text-muted-foreground">
        <div className="flex items-center gap-1.5">
          {inv.contributingDetectors.slice(0, 4).map((d) => (
            <DetectorTag key={d} code={d} className="!py-0 !px-1 !text-[9.5px]" />
          ))}
        </div>
        <Sparkline points={spark} />
      </div>
      <div className="flex items-center justify-between text-[10.5px] font-mono text-muted-foreground">
        <span>{inv.evidenceCount} ev · <span className="text-emerald-500">{inv.exoneratingCount} counter</span></span>
        <span>{relTime(inv.lastActivity)}</span>
      </div>
    </button>
  );
}

function Section({ title, icon: Icon, children, defaultOpen = true, action, testId }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border" data-testid={testId}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full h-9 px-3 flex items-center justify-between hover:bg-secondary/40 text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium"
      >
        <span className="flex items-center gap-2">
          {Icon && <Icon className="w-3.5 h-3.5" />}
          {title}
        </span>
        <span className="flex items-center gap-1.5">
          {action}
          <ChevronDown className={cn("w-3 h-3 transition-transform", !open && "-rotate-90")} />
        </span>
      </button>
      {open && <div className="pb-2">{children}</div>}
    </div>
  );
}

export default function LeftSidebar({ activeCaseId, onOpenCommandPalette, filterState, setFilterState }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    let l = INVESTIGATIONS.slice();
    if (filterState.status && filterState.status !== "all") {
      l = l.filter((i) => i.status === filterState.status);
    }
    if (filterState.risk && filterState.risk !== "all") {
      l = l.filter((i) => i.risk === filterState.risk);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      l = l.filter((i) => {
        const student = getStudent(i.studentId);
        return (
          i.id.toLowerCase().includes(q) ||
          student?.name.toLowerCase().includes(q) ||
          i.submissionId.toLowerCase().includes(q) ||
          i.tags.join(" ").toLowerCase().includes(q)
        );
      });
    }
    l.sort((a, b) => (a.priority > b.priority ? 1 : -1));
    return l;
  }, [filterState, query]);

  const pinned = list.filter((i) => i.pinned);
  const open = list.filter((i) => (i.status === "open" || i.status === "in_review") && !i.pinned);
  const decided = list.filter((i) => i.status === "decided" || i.status === "dismissed");
  const escalated = list.filter((i) => i.status === "escalated");

  return (
    <aside
      className="w-[300px] flex-none h-full border-r border-border flex flex-col bg-background"
      data-testid="left-sidebar"
    >
      {/* Header */}
      <div className="h-14 flex-none flex items-center px-3 border-b border-border gap-2">
        <button className="w-6 h-6 border border-border flex items-center justify-center hover:bg-secondary" onClick={() => navigate("/")} data-testid="sidebar-home">
          <div className="w-2 h-2 bg-foreground" />
        </button>
        <span className="font-mono text-[11.5px] tracking-[0.02em]">codemaster<span className="text-muted-foreground">/cip</span></span>
      </div>

      {/* Search + Filters */}
      <div className="p-3 border-b border-border flex flex-col gap-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            data-testid="sidebar-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cases, students…"
            className="w-full bg-secondary/70 border border-border pl-8 pr-16 py-1.5 text-[12.5px] focus:outline-none focus:border-blue-500 placeholder:text-muted-foreground"
          />
          <button
            onClick={onOpenCommandPalette}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 kbd"
          >⌘K</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={filterState.status}
            onChange={(e) => setFilterState((s) => ({ ...s, status: e.target.value }))}
            className="bg-secondary/70 border border-border px-2 py-1 text-[11.5px] focus:outline-none focus:border-blue-500 font-mono"
            data-testid="filter-status"
          >
            <option value="all">status · all</option>
            <option value="open">open</option>
            <option value="in_review">in review</option>
            <option value="decided">decided</option>
            <option value="escalated">escalated</option>
          </select>
          <select
            value={filterState.risk}
            onChange={(e) => setFilterState((s) => ({ ...s, risk: e.target.value }))}
            className="bg-secondary/70 border border-border px-2 py-1 text-[11.5px] focus:outline-none focus:border-blue-500 font-mono"
            data-testid="filter-risk"
          >
            <option value="all">risk · all</option>
            <option value="critical">critical</option>
            <option value="high">high</option>
            <option value="medium">medium</option>
            <option value="low">low</option>
            <option value="benign">benign</option>
          </select>
        </div>
      </div>

      {/* Saved views */}
      <div className="border-b border-border">
        <div className="px-3 pt-3 pb-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground flex items-center justify-between">
          <span className="flex items-center gap-2"><Filter className="w-3 h-3" /> Saved views</span>
        </div>
        <ul className="pb-2">
          {SAVED_VIEWS.map((v) => {
            const Icon = ICON_MAP[v.icon] || Inbox;
            return (
              <li key={v.id}>
                <button className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-secondary/60 text-[12.5px]">
                  <span className="flex items-center gap-2 text-foreground/90">
                    <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                    {v.name}
                  </span>
                  <span className="font-mono text-[10.5px] text-muted-foreground tabular">{v.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Queue */}
      <div className="flex-1 overflow-y-auto thin-scroll">
        {pinned.length > 0 && (
          <Section title={`Pinned · ${pinned.length}`} icon={Pin} defaultOpen testId="section-pinned">
            {pinned.map((inv) => (
              <QueueRow
                key={inv.id}
                inv={inv}
                active={activeCaseId === inv.id}
                onOpen={() => navigate(`/workspace/${inv.id}`)}
              />
            ))}
          </Section>
        )}
        <Section title={`Open · ${open.length}`} icon={Inbox} defaultOpen testId="section-open">
          {open.map((inv) => (
            <QueueRow
              key={inv.id}
              inv={inv}
              active={activeCaseId === inv.id}
              onOpen={() => navigate(`/workspace/${inv.id}`)}
            />
          ))}
        </Section>
        {escalated.length > 0 && (
          <Section title={`Escalated · ${escalated.length}`} icon={TriangleAlert} defaultOpen={false} testId="section-escalated">
            {escalated.map((inv) => (
              <QueueRow key={inv.id} inv={inv} active={activeCaseId === inv.id} onOpen={() => navigate(`/workspace/${inv.id}`)} />
            ))}
          </Section>
        )}
        {decided.length > 0 && (
          <Section title={`Decided · ${decided.length}`} icon={Archive} defaultOpen={false} testId="section-decided">
            {decided.map((inv) => (
              <QueueRow key={inv.id} inv={inv} active={activeCaseId === inv.id} onOpen={() => navigate(`/workspace/${inv.id}`)} />
            ))}
          </Section>
        )}
      </div>

      {/* Footer nav */}
      <div className="flex-none border-t border-border">
        {[
          { icon: Users, label: "Students" },
          { icon: BookOpen, label: "Assignments" },
          { icon: BarChart3, label: "Analytics" },
          { icon: SettingsIcon, label: "Settings" },
        ].map((it) => (
          <button
            key={it.label}
            className="w-full flex items-center gap-2 px-3 py-2 hover:bg-secondary/60 text-[12.5px] text-muted-foreground"
          >
            <it.icon className="w-3.5 h-3.5" />
            {it.label}
          </button>
        ))}
      </div>
    </aside>
  );
}
