// Global keyboard shortcut registry / hooks
import { useEffect } from "react";

export function useHotkey(combo, handler, deps = []) {
  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.toLowerCase();
      const meta = e.metaKey || e.ctrlKey;
      const shift = e.shiftKey;
      const parts = combo.toLowerCase().split("+").map((p) => p.trim());
      const needsMeta = parts.includes("mod") || parts.includes("cmd") || parts.includes("ctrl");
      const needsShift = parts.includes("shift");
      const targetKey = parts[parts.length - 1];
      if (needsMeta && !meta) return;
      if (needsShift && !shift) return;
      if (key !== targetKey) return;
      // ignore if typing in inputs unless meta combo
      const tag = (e.target && e.target.tagName) || "";
      if (!needsMeta && (tag === "INPUT" || tag === "TEXTAREA" || e.target.isContentEditable)) return;
      e.preventDefault();
      handler(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, deps);
}

export const SHORTCUTS = [
  { combo: "Mod+K", label: "Command Palette" },
  { combo: "Mod+/", label: "Global Search" },
  { combo: "G then Q", label: "Go to Queue" },
  { combo: "G then A", label: "Go to Analytics" },
  { combo: "[", label: "Prev case" },
  { combo: "]", label: "Next case" },
  { combo: "1-7", label: "Switch tab" },
  { combo: "E", label: "Escalate" },
  { combo: "D", label: "Dismiss" },
  { combo: "V", label: "Verdict" },
  { combo: "P", label: "Pin case" },
  { combo: "Mod+B", label: "Toggle left sidebar" },
  { combo: "Mod+I", label: "Toggle right inspector" },
  { combo: "?", label: "Show shortcuts" },
];
