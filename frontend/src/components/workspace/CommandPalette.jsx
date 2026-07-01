import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Command, CornerDownLeft, Search } from "lucide-react";
import { INVESTIGATIONS, getStudent } from "@/data/mockInvestigations";
import { STUDENTS, ASSIGNMENTS, SAVED_VIEWS } from "@/data/mockCore";
import { SHORTCUTS } from "@/lib/shortcuts";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

export default function CommandPalette({ open, onClose, onSelectCase }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();
  const { toggle: toggleTheme } = useTheme();

  useEffect(() => {
    if (open) {
      setQ("");
      setIdx(0);
    }
  }, [open]);

  const items = useMemo(() => {
    const query = q.toLowerCase().trim();
    const results = [];

    INVESTIGATIONS.forEach((i) => {
      const student = getStudent(i.studentId);
      const hay = `${i.id} ${student?.name} ${i.submissionId} ${i.tags.join(" ")}`.toLowerCase();
      if (!query || hay.includes(query)) {
        results.push({
          kind: "Case",
          id: i.id,
          label: i.id,
          detail: `${student?.name} · ${i.submissionId} · ${i.risk}`,
          action: () => {
            onSelectCase?.(i.id);
            navigate(`/workspace/${i.id}`);
            onClose();
          },
        });
      }
    });

    STUDENTS.forEach((s) => {
      const hay = `${s.name} ${s.number} ${s.email}`.toLowerCase();
      if (!query || hay.includes(query)) {
        results.push({
          kind: "Student",
          id: s.id,
          label: s.name,
          detail: `${s.number} · ${s.cohort} · ${s.year}`,
          action: () => onClose(),
        });
      }
    });

    ASSIGNMENTS.forEach((a) => {
      const hay = `${a.code} ${a.name}`.toLowerCase();
      if (!query || hay.includes(query)) {
        results.push({
          kind: "Assignment",
          id: a.id,
          label: `${a.code} · ${a.name}`,
          detail: `${a.course} · ${a.submissionsCount} submissions`,
          action: () => onClose(),
        });
      }
    });

    SAVED_VIEWS.forEach((v) => {
      const hay = v.name.toLowerCase();
      if (!query || hay.includes(query)) {
        results.push({
          kind: "View",
          id: v.id,
          label: v.name,
          detail: `${v.count} cases · ${v.kind}`,
          action: () => onClose(),
        });
      }
    });

    // Commands
    const commands = [
      { label: "Toggle dark / light theme", detail: "T", action: () => { toggleTheme(); onClose(); } },
      { label: "Escalate current case", detail: "E", action: () => onClose() },
      { label: "Dismiss current case", detail: "D", action: () => onClose() },
      { label: "Approve current case", detail: "A", action: () => onClose() },
      { label: "Pin current case", detail: "P", action: () => onClose() },
    ];
    commands.forEach((c) => {
      if (!query || c.label.toLowerCase().includes(query)) {
        results.push({ kind: "Command", id: c.label, label: c.label, detail: c.detail, action: c.action });
      }
    });

    return results.slice(0, 40);
  }, [q, navigate, onClose, onSelectCase]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, items.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
      else if (e.key === "Enter") {
        e.preventDefault();
        items[idx]?.action?.();
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, items, idx, onClose]);

  if (!open) return null;

  const grouped = items.reduce((acc, it) => {
    acc[it.kind] = acc[it.kind] || [];
    acc[it.kind].push(it);
    return acc;
  }, {});

  let counter = -1;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-32" data-testid="command-palette-root">
      <div className="fixed inset-0 bg-background/70 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-[720px] max-w-[92vw] border border-border bg-card shadow-2xl">
        <div className="flex items-center gap-3 px-4 h-12 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            data-testid="command-palette-input"
            autoFocus
            value={q}
            onChange={(e) => { setQ(e.target.value); setIdx(0); }}
            placeholder="Search cases, students, assignments, commands…"
            className="flex-1 bg-transparent text-[14px] focus:outline-none placeholder:text-muted-foreground"
          />
          <span className="kbd">esc</span>
        </div>
        <div className="max-h-[400px] overflow-y-auto thin-scroll py-1">
          {items.length === 0 && (
            <div className="p-6 text-center text-[13px] text-muted-foreground">No results.</div>
          )}
          {Object.entries(grouped).map(([kind, list]) => (
            <div key={kind}>
              <div className="px-4 py-1.5 text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">{kind}</div>
              {list.map((it) => {
                counter += 1;
                const active = counter === idx;
                return (
                  <button
                    key={`${it.kind}-${it.id}`}
                    onClick={() => it.action?.()}
                    onMouseEnter={() => setIdx(counter)}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2 text-[13px] text-left",
                      active ? "bg-secondary/80" : "hover:bg-secondary/50",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{it.label}</div>
                      <div className="text-[11px] text-muted-foreground truncate font-mono">{it.detail}</div>
                    </div>
                    {active && <CornerDownLeft className="w-3.5 h-3.5 text-muted-foreground" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="border-t border-border h-9 px-4 flex items-center justify-between text-[10.5px] font-mono text-muted-foreground">
          <div className="flex items-center gap-4">
            <span><span className="kbd">↑</span> <span className="kbd">↓</span> navigate</span>
            <span><span className="kbd">⏎</span> select</span>
          </div>
          <div className="flex items-center gap-1"><Command className="w-3 h-3" /> command palette</div>
        </div>
      </div>
    </div>
  );
}

export function ShortcutsSheet({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" data-testid="shortcuts-root">
      <div className="fixed inset-0 bg-background/70 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-[520px] max-w-[92vw] border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Keyboard</div>
            <div className="text-lg font-medium">Shortcuts</div>
          </div>
          <button className="kbd" onClick={onClose}>esc</button>
        </div>
        <ul className="grid grid-cols-1 gap-1">
          {SHORTCUTS.map((s) => (
            <li key={s.combo} className="flex items-center justify-between py-1.5 border-b border-border/60 last:border-0">
              <span className="text-[13px]">{s.label}</span>
              <span className="flex items-center gap-1">
                {s.combo.split(" ").map((chunk, i) => (
                  <span key={i} className="flex items-center gap-1">
                    {chunk.split("+").map((k) => (
                      <span key={k} className="kbd">{k.replace("Mod", "⌘")}</span>
                    ))}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
