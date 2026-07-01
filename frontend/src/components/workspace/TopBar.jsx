import { useState } from "react";
import { Search, Command as CmdIcon, Sun, Moon, HelpCircle, PanelLeftClose, PanelRightClose, ArrowLeft } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export default function TopBar({
  onOpenCommandPalette,
  onOpenShortcuts,
  onToggleLeft,
  onToggleRight,
  activeCase,
  onSwitchCase,
  cases,
}) {
  const { theme, toggle } = useTheme();
  return (
    <header
      className="h-14 flex-none border-b border-border flex items-center gap-3 px-3 bg-background z-10"
      data-testid="workspace-topbar"
    >
      <button className="w-7 h-7 border border-border flex items-center justify-center hover:bg-secondary" onClick={onToggleLeft} title="Toggle left sidebar (⌘B)" data-testid="topbar-toggle-left">
        <PanelLeftClose className="w-3.5 h-3.5" />
      </button>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground hover:text-foreground border border-border px-2 py-1 h-7"
        data-testid="topbar-home"
      >
        <ArrowLeft className="w-3 h-3" /> Overview
      </Link>

      {/* Case tabs */}
      <div className="flex items-center h-full overflow-x-auto flex-1 min-w-0 gap-0">
        {cases.map((c) => (
          <button
            key={c.id}
            data-testid={`case-tab-${c.id}`}
            onClick={() => onSwitchCase(c.id)}
            className={cn(
              "h-full px-3 border-r border-border flex items-center gap-2 whitespace-nowrap transition-colors text-[12.5px]",
              activeCase === c.id ? "bg-secondary/70 text-foreground" : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground",
            )}
          >
            <span className={cn("w-1.5 h-1.5",
              c.status === "open" ? "bg-blue-500" :
              c.status === "in_review" ? "bg-amber-500" :
              c.status === "decided" ? "bg-emerald-500" :
              c.status === "escalated" ? "bg-red-500" : "bg-muted-foreground",
            )} />
            <span className="font-mono">{c.id}</span>
            <span className="text-muted-foreground truncate max-w-[160px]">· {c.studentName}</span>
          </button>
        ))}
      </div>

      {/* Global search */}
      <button
        onClick={onOpenCommandPalette}
        className="h-7 px-2.5 min-w-[260px] flex items-center justify-between gap-2 border border-border bg-secondary/60 hover:bg-secondary text-[12px] text-muted-foreground"
        data-testid="topbar-search"
      >
        <span className="flex items-center gap-2">
          <Search className="w-3.5 h-3.5" />
          Search cases, evidence, students…
        </span>
        <span className="flex items-center gap-1">
          <span className="kbd">⌘</span><span className="kbd">K</span>
        </span>
      </button>

      <button className="w-7 h-7 border border-border flex items-center justify-center hover:bg-secondary" onClick={onOpenShortcuts} title="Shortcuts (?)" data-testid="topbar-shortcuts">
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={toggle}
        className="w-7 h-7 border border-border flex items-center justify-center hover:bg-secondary"
        title="Toggle theme"
        data-testid="topbar-theme"
      >
        {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      </button>
      <button className="w-7 h-7 border border-border flex items-center justify-center hover:bg-secondary" onClick={onToggleRight} title="Toggle right inspector (⌘I)" data-testid="topbar-toggle-right">
        <PanelRightClose className="w-3.5 h-3.5" />
      </button>

      <div className="pl-3 border-l border-border flex items-center gap-2 h-full">
        <div className="w-7 h-7 border border-border bg-secondary flex items-center justify-center text-[10.5px] font-mono">KL</div>
        <div className="hidden md:block leading-tight">
          <div className="text-[12px]">Dr. Karen Liu</div>
          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">lead instructor</div>
        </div>
      </div>
    </header>
  );
}
