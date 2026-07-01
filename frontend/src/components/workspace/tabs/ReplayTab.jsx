import { useEffect, useMemo, useRef, useState } from "react";
import { useReplay } from "@/api/hooks";
import {
  Play, Pause, SkipBack, SkipForward, Rewind, FastForward,
  Keyboard, Clipboard, Focus as FocusIcon, TerminalSquare, Wrench, Send, LogIn, Zap, Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_STYLE = {
  session_start: { icon: LogIn, color: "bg-blue-500", label: "session" },
  focus_gain: { icon: FocusIcon, color: "bg-blue-500", label: "focus+" },
  focus_loss: { icon: FocusIcon, color: "bg-amber-500", label: "focus-" },
  typing_burst: { icon: Keyboard, color: "bg-emerald-500", label: "typing" },
  compile: { icon: Wrench, color: "bg-blue-500", label: "compile" },
  terminal_run: { icon: TerminalSquare, color: "bg-emerald-500", label: "terminal" },
  paste: { icon: Clipboard, color: "bg-red-500", label: "paste" },
  idle: { icon: Pause, color: "bg-muted-foreground", label: "idle" },
  submit: { icon: Send, color: "bg-blue-500", label: "submit" },
};

function fmtMS(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function ReplayTab({ inv }) {
  const q = useReplay(inv.id);
  const replay = q.data;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(60);
  const rafRef = useRef();

  useEffect(() => {
    if (!playing || !replay) return;
    let last = performance.now();
    const step = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => {
        const next = prev + dt * speed;
        if (next >= replay.totalSeconds) {
          setPlaying(false);
          return replay.totalSeconds;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, speed, replay]);

  const currentEvent = useMemo(() => {
    if (!replay) return null;
    let cur = replay.events[0];
    for (const e of replay.events) if (e.t <= t) cur = e;
    return cur;
  }, [t, replay]);

  if (q.isLoading || !replay) {
    return <div className="p-10 text-muted-foreground text-[12px] flex items-center gap-2" data-testid="tab-replay"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading replay…</div>;
  }

  const setPct = (pct) => setT(Math.max(0, Math.min(replay.totalSeconds, pct * replay.totalSeconds)));

  return (
    <div className="flex flex-col h-full" data-testid="tab-replay">
      {/* Playback header */}
      <div className="border-b border-border px-6 py-3 flex-none flex items-center gap-3">
        <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Behavioral replay</div>
        <div className="flex items-center gap-1 ml-2">
          <button className="w-8 h-8 border border-border flex items-center justify-center hover:bg-secondary" onClick={() => setT(0)} data-testid="replay-restart">
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button className="w-8 h-8 border border-border flex items-center justify-center hover:bg-secondary" onClick={() => setT((v) => Math.max(0, v - 30))}>
            <Rewind className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setPlaying((p) => !p)}
            data-testid="replay-play"
            className={cn("w-9 h-8 border flex items-center justify-center", playing ? "bg-secondary border-border" : "bg-foreground text-background border-foreground")}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button className="w-8 h-8 border border-border flex items-center justify-center hover:bg-secondary" onClick={() => setT((v) => Math.min(replay.totalSeconds, v + 30))}>
            <FastForward className="w-3.5 h-3.5" />
          </button>
          <button className="w-8 h-8 border border-border flex items-center justify-center hover:bg-secondary" onClick={() => setT(replay.totalSeconds)}>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-1 ml-2">
          {[10, 30, 60, 120].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              data-testid={`replay-speed-${s}`}
              className={cn("border border-border px-2 py-1 text-[11px] font-mono", speed === s ? "bg-secondary" : "hover:bg-secondary/40")}
            >{s}×</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-3 text-[12px] font-mono">
          <span className="tabular text-foreground">{fmtMS(t)}</span>
          <span className="text-muted-foreground">/ {fmtMS(replay.totalSeconds)}</span>
        </div>
      </div>

      {/* Scrubber + tracks */}
      <div className="px-6 py-4 border-b border-border flex-none">
        {/* Tracks */}
        <div className="space-y-1.5">
          {["Keystrokes", "Pastes", "Focus", "Compile / Run", "System"].map((track) => {
            const relevantTypes = {
              "Keystrokes": ["typing_burst"],
              "Pastes": ["paste"],
              "Focus": ["focus_loss", "focus_gain"],
              "Compile / Run": ["compile", "terminal_run"],
              "System": ["session_start", "submit", "idle"],
            }[track];
            return (
              <div key={track} className="flex items-center gap-3">
                <div className="w-28 text-[11px] font-mono text-muted-foreground uppercase tracking-[0.12em] flex-none">{track}</div>
                <div className="relative flex-1 h-6 bg-secondary/40 border border-border">
                  {replay.events.filter((e) => relevantTypes.includes(e.type)).map((e, i) => {
                    const style = TYPE_STYLE[e.type];
                    const left = (e.t / replay.totalSeconds) * 100;
                    const width = e.durationSec ? Math.max(0.6, (e.durationSec / replay.totalSeconds) * 100) : 0.6;
                    return (
                      <div
                        key={i}
                        title={`${style.label} · ${fmtMS(e.t)}`}
                        className={cn("absolute top-0 h-full", style.color, e.type === "paste" && "border border-red-400")}
                        style={{ left: `${left}%`, width: `${width}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Scrubber */}
        <div className="mt-4 flex items-center gap-3">
          <div className="w-28 text-[11px] font-mono text-muted-foreground uppercase tracking-[0.12em] flex-none">Playhead</div>
          <div
            className="relative flex-1 h-2 bg-secondary cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setPct((e.clientX - rect.left) / rect.width);
            }}
            data-testid="replay-scrubber"
          >
            <div className="absolute top-0 left-0 h-full bg-blue-500" style={{ width: `${(t / replay.totalSeconds) * 100}%` }} />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-1 h-6 bg-foreground -mt-0.5 shadow"
              style={{ left: `${(t / replay.totalSeconds) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Focus state — what's happening now + upcoming */}
      <div className="flex-1 overflow-y-auto thin-scroll grid grid-cols-12 gap-6 p-6">
        <div className="col-span-8">
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-3">Now playing</div>
          <div className={cn("border p-5 bg-card",
            currentEvent.type === "paste" ? "border-red-500/40" :
            currentEvent.type === "focus_loss" ? "border-amber-500/40" :
            "border-border",
          )}>
            <div className="flex items-center gap-3 mb-3">
              <div className={cn("w-8 h-8 flex items-center justify-center", TYPE_STYLE[currentEvent.type]?.color || "bg-muted-foreground", "text-white")}>
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[14px] font-medium">{TYPE_STYLE[currentEvent.type]?.label || currentEvent.type} · {fmtMS(currentEvent.t)}</div>
                <div className="text-[11.5px] font-mono text-muted-foreground">
                  {currentEvent.region ? `region: ${currentEvent.region}` : ""}
                  {currentEvent.cmd ? ` · cmd: ${currentEvent.cmd}` : ""}
                  {currentEvent.lines ? ` · ${currentEvent.lines} lines` : ""}
                  {currentEvent.chars ? ` · ${currentEvent.chars} chars` : ""}
                  {currentEvent.durationSec ? ` · ${currentEvent.durationSec}s` : ""}
                </div>
              </div>
            </div>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              {currentEvent.type === "paste"
                ? "Paste event reconstructed. Origin external (non-editor). Provenance recorded; compare with PCRE evidence card."
                : currentEvent.type === "typing_burst"
                ? "Keystroke burst. Cadence and correction pattern feed BIE analysis."
                : currentEvent.type === "focus_loss"
                ? "Editor lost focus. SCE tracks tab-switch duration for correlation with subsequent edits."
                : currentEvent.type === "compile"
                ? "Build invoked. Success/warning status is used by SCE for debugging discipline scoring."
                : currentEvent.type === "terminal_run"
                ? "Local execution observed. Multiple pre-paste runs are strong exonerating signals."
                : "Session marker."}
            </p>
          </div>
        </div>

        <div className="col-span-4">
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-3">Event tape</div>
          <div className="border border-border max-h-[420px] overflow-y-auto thin-scroll">
            {replay.events.map((e, i) => {
              const style = TYPE_STYLE[e.type];
              const Icon = style?.icon || Zap;
              const active = e === currentEvent;
              return (
                <button
                  key={i}
                  onClick={() => setT(e.t)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 border-b border-border/60 last:border-0 text-left text-[11.5px]",
                    active ? "bg-secondary/80" : "hover:bg-secondary/40",
                  )}
                >
                  <span className={cn("w-1.5 h-1.5", style?.color)} />
                  <Icon className="w-3 h-3 text-muted-foreground" />
                  <span className="font-mono text-muted-foreground w-12 tabular">{fmtMS(e.t)}</span>
                  <span className="flex-1 truncate">{style?.label || e.type}{e.region ? ` · ${e.region}` : ""}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
