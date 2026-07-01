import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { INVESTIGATIONS, getStudent, getInvestigation } from "@/data/mockInvestigations";
import LeftSidebar from "@/components/workspace/LeftSidebar";
import RightInspector from "@/components/workspace/RightInspector";
import TopBar from "@/components/workspace/TopBar";
import CaseHeader from "@/components/workspace/CaseHeader";
import CommandPalette, { ShortcutsSheet } from "@/components/workspace/CommandPalette";
import TimelineTab from "@/components/workspace/tabs/TimelineTab";
import EvidenceTab from "@/components/workspace/tabs/EvidenceTab";
import SourceCodeTab from "@/components/workspace/tabs/SourceCodeTab";
import ReplayTab from "@/components/workspace/tabs/ReplayTab";
import GraphTab from "@/components/workspace/tabs/GraphTab";
import CorrelationsTab from "@/components/workspace/tabs/CorrelationsTab";
import DecisionTab from "@/components/workspace/tabs/DecisionTab";
import { cn } from "@/lib/utils";
import { useHotkey } from "@/lib/shortcuts";
import {
  Clock, ListTree, FileCode2, Play, Network, Sparkles, ShieldCheck, Inbox,
} from "lucide-react";

const TABS = [
  { id: "timeline", label: "Timeline", icon: Clock, key: "1" },
  { id: "evidence", label: "Evidence", icon: ListTree, key: "2" },
  { id: "source", label: "Source Code", icon: FileCode2, key: "3" },
  { id: "replay", label: "Replay", icon: Play, key: "4" },
  { id: "graph", label: "Graph", icon: Network, key: "5" },
  { id: "correlations", label: "Correlations", icon: Sparkles, key: "6" },
  { id: "decision", label: "Decision", icon: ShieldCheck, key: "7" },
];

export default function Workspace() {
  const { caseId } = useParams();
  const navigate = useNavigate();

  // Multi-tab support — track open cases
  const [openIds, setOpenIds] = useState(() => {
    return caseId ? [caseId] : [INVESTIGATIONS[0].id];
  });
  const [activeId, setActiveId] = useState(caseId || INVESTIGATIONS[0].id);
  const [activeTab, setActiveTab] = useState("timeline");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [filterState, setFilterState] = useState({ status: "all", risk: "all" });

  useEffect(() => {
    if (caseId && !openIds.includes(caseId)) {
      setOpenIds((ids) => [...ids, caseId]);
    }
    if (caseId) setActiveId(caseId);
  }, [caseId]);

  const inv = getInvestigation(activeId) || INVESTIGATIONS[0];

  const openCases = useMemo(() => {
    return openIds.map((id) => {
      const i = getInvestigation(id);
      const s = getStudent(i.studentId);
      return { id: i.id, status: i.status, studentName: s?.name };
    });
  }, [openIds]);

  // Hotkeys
  useHotkey("Mod+K", () => setPaletteOpen(true), []);
  useHotkey("Mod+/", () => setPaletteOpen(true), []);
  useHotkey("Mod+B", () => setShowLeft((s) => !s), []);
  useHotkey("Mod+I", () => setShowRight((s) => !s), []);
  useHotkey("?", () => setShortcutsOpen(true), []);
  useHotkey("1", () => setActiveTab("timeline"), []);
  useHotkey("2", () => setActiveTab("evidence"), []);
  useHotkey("3", () => setActiveTab("source"), []);
  useHotkey("4", () => setActiveTab("replay"), []);
  useHotkey("5", () => setActiveTab("graph"), []);
  useHotkey("6", () => setActiveTab("correlations"), []);
  useHotkey("7", () => setActiveTab("decision"), []);
  useHotkey("[", () => {
    const idx = INVESTIGATIONS.findIndex((i) => i.id === activeId);
    const prev = INVESTIGATIONS[Math.max(0, idx - 1)];
    if (prev) navigate(`/workspace/${prev.id}`);
  }, [activeId, navigate]);
  useHotkey("]", () => {
    const idx = INVESTIGATIONS.findIndex((i) => i.id === activeId);
    const next = INVESTIGATIONS[Math.min(INVESTIGATIONS.length - 1, idx + 1)];
    if (next) navigate(`/workspace/${next.id}`);
  }, [activeId, navigate]);

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-background text-foreground" data-testid="workspace-root">
      <TopBar
        onOpenCommandPalette={() => setPaletteOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onToggleLeft={() => setShowLeft((s) => !s)}
        onToggleRight={() => setShowRight((s) => !s)}
        cases={openCases}
        activeCase={activeId}
        onSwitchCase={(id) => navigate(`/workspace/${id}`)}
      />

      <div className="flex flex-1 min-h-0">
        {showLeft && (
          <LeftSidebar
            activeCaseId={activeId}
            onOpenCommandPalette={() => setPaletteOpen(true)}
            filterState={filterState}
            setFilterState={setFilterState}
          />
        )}

        {/* Center workspace */}
        <main className="flex-1 min-w-0 flex flex-col bg-background">
          <CaseHeader inv={inv} />

          {/* Tabs */}
          <div className="border-b border-border flex items-center gap-0 px-2 h-10 flex-none bg-background overflow-x-auto">
            {TABS.map((tb) => {
              const Icon = tb.icon;
              const active = activeTab === tb.id;
              return (
                <button
                  key={tb.id}
                  onClick={() => setActiveTab(tb.id)}
                  data-testid={`tab-${tb.id}`}
                  className={cn(
                    "h-full px-3 flex items-center gap-2 text-[12.5px] border-b-2 -mb-px",
                    active
                      ? "border-blue-500 text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/40",
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tb.label}</span>
                  <span className="kbd">{tb.key}</span>
                </button>
              );
            })}
            <div className="ml-auto text-[10.5px] font-mono text-muted-foreground pr-2">
              <span className="kbd">[</span> prev · <span className="kbd">]</span> next
            </div>
          </div>

          <div className="flex-1 min-h-0 bg-background">
            {activeTab === "timeline" && <TimelineTab inv={inv} />}
            {activeTab === "evidence" && <EvidenceTab inv={inv} />}
            {activeTab === "source" && <SourceCodeTab inv={inv} />}
            {activeTab === "replay" && <ReplayTab inv={inv} />}
            {activeTab === "graph" && <GraphTab inv={inv} />}
            {activeTab === "correlations" && <CorrelationsTab inv={inv} />}
            {activeTab === "decision" && <DecisionTab inv={inv} />}
          </div>
        </main>

        {showRight && <RightInspector inv={inv} />}
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onSelectCase={(id) => setOpenIds((ids) => (ids.includes(id) ? ids : [...ids, id]))} />
      <ShortcutsSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* Status bar */}
      <footer className="h-6 flex-none border-t border-border px-3 flex items-center justify-between text-[10.5px] font-mono text-muted-foreground bg-background" data-testid="workspace-statusbar">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-emerald-500" /> detectors 5/5 healthy</span>
          <span>region us-west-2</span>
          <span>build 2411.30</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{INVESTIGATIONS.filter((i) => i.status === "open" || i.status === "in_review").length} open · {INVESTIGATIONS.filter((i) => i.pinned).length} pinned</span>
          <span>latency p50 168ms</span>
          <span><span className="kbd">?</span> shortcuts</span>
        </div>
      </footer>
    </div>
  );
}
