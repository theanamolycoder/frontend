import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ShieldCheck,
  Network,
  Timer,
  Scale,
  Terminal,
  Fingerprint,
  ChevronRight,
  KeyRound,
  Command,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const KEY_PROPS = [
  {
    icon: Scale,
    title: "Evidence-first, verdict-last",
    body: "Every case surfaces incriminating and exonerating evidence with equal weight. Teachers investigate — algorithms don't decide.",
  },
  {
    icon: Network,
    title: "Correlations, not similarity scores",
    body: "Signals from USI, PCRE, SCE, BIE, and IFI compose into named correlation groups with human-readable narratives.",
  },
  {
    icon: Timer,
    title: "Behavioral replay",
    body: "Scrub through typing, pastes, terminal runs, and focus events. Reconstruct what happened, second by second.",
  },
  {
    icon: Terminal,
    title: "Diff, AST, and concept overlap",
    body: "Compare source at line, structural, and idea level. Course-provided boilerplate is auto-hidden.",
  },
  {
    icon: Fingerprint,
    title: "Stylistic fingerprints",
    body: "IFI compares each submission against the student's own 30-day corpus. Growth is expected — mismatches are surfaced.",
  },
  {
    icon: ShieldCheck,
    title: "Auditable decisions",
    body: "Every verdict is signed, timestamped, and reversible. Escalate to review panels with one keystroke.",
  },
];

const DETECTOR_ROW = [
  { code: "USI", label: "Unified Similarity Index" },
  { code: "PCRE", label: "Paste & Copy Reconstruction" },
  { code: "SCE", label: "Session Context Engine" },
  { code: "BIE", label: "Behavioral Inference Engine" },
  { code: "IFI", label: "Independent Fingerprint Inspector" },
];

export default function Landing() {
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground" data-testid="landing-root">
      {/* Ambient background */}
      <div className="fixed inset-0 grid-bg opacity-40 pointer-events-none" />
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_hsl(var(--primary)/0.08),_transparent_60%)]" />

      {/* Top bar */}
      <header className="relative z-10 border-b border-border">
        <div className="max-w-[1440px] mx-auto px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border border-foreground/80 flex items-center justify-center">
              <div className="w-2 h-2 bg-foreground" />
            </div>
            <div className="font-mono text-[13px] tracking-[0.02em]">
              codemaster<span className="text-muted-foreground">/integrity</span>
            </div>
            <span className="ml-2 text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground border border-border px-1.5 py-0.5">
              v3.4 · prototype
            </span>
          </div>
          <nav className="flex items-center gap-6 text-[13px] text-muted-foreground">
            <a className="hover:text-foreground transition-colors" href="#philosophy">Philosophy</a>
            <a className="hover:text-foreground transition-colors" href="#detectors">Detectors</a>
            <a className="hover:text-foreground transition-colors" href="#workflow">Workflow</a>
            <button
              onClick={toggle}
              className="text-foreground hover:opacity-80 border border-border px-2 py-1 font-mono text-[11px]"
              data-testid="landing-theme-toggle"
            >
              {theme === "dark" ? "◐ dark" : "◑ light"}
            </button>
            <Link
              to="/workspace"
              data-testid="landing-launch-cta-nav"
              className="inline-flex items-center gap-1.5 text-foreground border border-foreground px-3 py-1.5 hover:bg-foreground hover:text-background transition-colors font-medium"
            >
              Launch workspace <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-[1440px] mx-auto px-8 pt-24 pb-16">
        <div className="grid grid-cols-12 gap-10 items-start">
          <div className="col-span-12 lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-border px-2.5 py-1 mb-6 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <span className="w-1.5 h-1.5 bg-emerald-500" />
              live detector fleet · 5/5 healthy
            </div>
            <h1 className="text-5xl lg:text-[64px] leading-[1.02] tracking-tight font-medium mb-6">
              The investigation platform for
              <br />
              <span className="text-muted-foreground">academic integrity in code.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed mb-8">
              CodeMaster is not a plagiarism checker. It&apos;s an evidence-based investigation workspace.
              Teachers see every signal — typing cadence, paste provenance, AST overlap, session context,
              stylistic fingerprints — and reach their own conclusions.
            </p>
            <div className="flex items-center gap-3">
              <Link
                to="/workspace"
                data-testid="landing-launch-cta"
                className="inline-flex items-center gap-2 bg-foreground text-background px-5 py-3 text-[14px] font-medium hover:opacity-90 transition-opacity"
              >
                Launch teacher workspace
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a
                href="#philosophy"
                className="inline-flex items-center gap-2 border border-border px-5 py-3 text-[14px] hover:bg-secondary transition-colors"
              >
                Read the investigation philosophy
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
            <div className="mt-10 flex items-center gap-6 text-[12px] text-muted-foreground">
              <div className="flex items-center gap-2">
                <Command className="w-3.5 h-3.5" />
                <span className="kbd">⌘</span><span className="kbd">K</span> command palette
              </div>
              <div className="flex items-center gap-2">
                <KeyRound className="w-3.5 h-3.5" />
                keyboard-first · sub-200ms interactions
              </div>
            </div>
          </div>

          {/* Right — case-card mock */}
          <div className="col-span-12 lg:col-span-5">
            <div className="border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-border">
                <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <span className="w-1.5 h-1.5 bg-amber-500" />
                  INV-2411-0142 · in review
                </div>
                <div className="text-[11px] text-muted-foreground">confidence 0.71</div>
              </div>

              <div className="flex items-start gap-3 mb-4">
                <div className="w-9 h-9 border border-border bg-secondary flex items-center justify-center font-mono text-[13px]">MR</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium">Marcus Rowe · wordladder.cpp</div>
                  <div className="text-[11px] text-muted-foreground font-mono">PSET-04 · Q3 · Word Ladder BFS</div>
                </div>
                <span className="text-[10px] uppercase tracking-widest border border-amber-500/30 text-amber-500 bg-amber-500/5 px-1.5 py-0.5 font-mono">high</span>
              </div>

              <div className="space-y-2 text-[12px]">
                {[
                  { s: "PCRE", d: "Large paste · 62 lines (external)", sev: "high" },
                  { s: "USI", d: "AST match 0.87 · cluster-B", sev: "high" },
                  { s: "BIE", d: "Absent debugging cycles on BFS", sev: "medium" },
                  { s: "SCE", d: "8 focus-losses before paste", sev: "medium" },
                  { s: "BIE", d: "Natural typing on queue setup", sev: "counter" },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-3 py-1.5 border-b border-border/60 last:border-0">
                    <span className="font-mono text-[10.5px] text-muted-foreground w-10">{row.s}</span>
                    <span className="flex-1 truncate">{row.d}</span>
                    <span className={
                      row.sev === "high"    ? "text-red-500 text-[10.5px] font-mono uppercase" :
                      row.sev === "medium"  ? "text-amber-500 text-[10.5px] font-mono uppercase" :
                                              "text-emerald-500 text-[10.5px] font-mono uppercase"
                    }>
                      {row.sev === "counter" ? "counter" : row.sev}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
                <span>14 evidence · 3 correlation groups · 1 conflict</span>
                <Link to="/workspace/INV-2411-0142" className="text-foreground hover:opacity-80 flex items-center gap-1" data-testid="landing-open-hero-case">
                  Open case <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] font-mono">
              <div className="border border-border p-3">
                <div className="text-muted-foreground">evidence</div>
                <div className="text-2xl tabular tracking-tight mt-1">14</div>
              </div>
              <div className="border border-border p-3">
                <div className="text-muted-foreground">counter</div>
                <div className="text-2xl tabular tracking-tight mt-1 text-emerald-500">5</div>
              </div>
              <div className="border border-border p-3">
                <div className="text-muted-foreground">latency p50</div>
                <div className="text-2xl tabular tracking-tight mt-1">168<span className="text-sm text-muted-foreground">ms</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section id="philosophy" className="relative z-10 border-t border-border">
        <div className="max-w-[1440px] mx-auto px-8 py-20">
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-3">§ 01 · Philosophy</div>
          <h2 className="text-3xl lg:text-4xl tracking-tight font-medium mb-6 max-w-3xl">
            Evidence &rarr; Correlation &rarr; Timeline &rarr; Context &rarr;
            <span className="text-muted-foreground"> human decision.</span>
          </h2>
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-5 text-[15px] leading-relaxed text-muted-foreground space-y-4">
              <p>
                Similarity scores and AI confidences are lossy. They collapse an investigation into a single number
                and hide the reasoning that a teacher needs to act with integrity.
              </p>
              <p>
                CodeMaster is designed around a different discipline. Every signal is presented as evidence with a
                subsystem, a timestamp, a severity, a confidence, and — most importantly — a narrative that a
                teacher can read, question, and disagree with.
              </p>
              <p className="text-foreground">
                The teacher is an investigator, not a moderator. The verdict is theirs alone.
              </p>
            </div>
            <div className="col-span-12 lg:col-span-7 grid grid-cols-2 gap-3">
              {KEY_PROPS.map((p) => (
                <div key={p.title} className="border border-border p-5 hover:bg-secondary/30 transition-colors">
                  <p.icon className="w-4 h-4 text-muted-foreground mb-3" />
                  <div className="text-[14px] font-medium mb-2">{p.title}</div>
                  <div className="text-[12.5px] text-muted-foreground leading-relaxed">{p.body}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Detectors */}
      <section id="detectors" className="relative z-10 border-t border-border bg-secondary/20">
        <div className="max-w-[1440px] mx-auto px-8 py-20">
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-3">§ 02 · Detector fleet</div>
          <h2 className="text-3xl lg:text-4xl tracking-tight font-medium mb-10 max-w-3xl">
            Five specialized detectors. One correlated view.
          </h2>
          <div className="grid grid-cols-5 gap-0 border border-border">
            {DETECTOR_ROW.map((d, i) => (
              <div
                key={d.code}
                className={`p-6 ${i < DETECTOR_ROW.length - 1 ? "border-r border-border" : ""} bg-background`}
              >
                <div className="font-mono text-[11px] text-muted-foreground mb-2">Subsystem</div>
                <div className="text-2xl font-mono tracking-tight mb-3">{d.code}</div>
                <div className="text-[12.5px] text-foreground leading-snug">{d.label}</div>
                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500" /> healthy
                  </span>
                  <span>v{["3.4.1", "2.1.7", "1.9.2", "4.0.0", "2.3.0"][i]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="relative z-10 border-t border-border">
        <div className="max-w-[1440px] mx-auto px-8 py-20">
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-3">§ 03 · Investigation workflow</div>
          <h2 className="text-3xl lg:text-4xl tracking-tight font-medium mb-10 max-w-3xl">
            From queue to verdict. Zero scrolling fatigue.
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-5 gap-0 border border-border">
            {[
              { n: "01", t: "Queue", d: "Rank cases by risk, priority, and evidence health. Save your own views." },
              { n: "02", t: "Timeline", d: "See the session unfold. Typing, paste, focus, compile, submit." },
              { n: "03", t: "Evidence", d: "Grouped by subsystem. Incriminating and counter-evidence side by side." },
              { n: "04", t: "Correlate", d: "Named correlation groups with narratives. Explicit conflicts, never hidden." },
              { n: "05", t: "Decide", d: "Verdict, reason, and audit trail. Escalate, dismiss, or approve." },
            ].map((s, i) => (
              <li key={s.n} className={`p-6 bg-background ${i < 4 ? "md:border-r border-border" : ""} border-b md:border-b-0 border-border`}>
                <div className="font-mono text-[11px] text-muted-foreground mb-3">{s.n}</div>
                <div className="text-[15px] font-medium mb-2">{s.t}</div>
                <div className="text-[12.5px] text-muted-foreground leading-relaxed">{s.d}</div>
              </li>
            ))}
          </ol>

          <div className="mt-16 flex items-center justify-between border-t border-border pt-10">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-2">Ready when you are</div>
              <div className="text-2xl font-medium">Open the workspace with realistic mock data.</div>
            </div>
            <Link
              to="/workspace"
              data-testid="landing-launch-cta-footer"
              className="inline-flex items-center gap-2 bg-foreground text-background px-6 py-3 hover:opacity-90 transition-opacity"
            >
              Launch teacher workspace
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-border">
        <div className="max-w-[1440px] mx-auto px-8 py-8 flex items-center justify-between text-[11.5px] font-mono text-muted-foreground">
          <div>codemaster / integrity platform · prototype · not affiliated with any listed institution</div>
          <div className="flex items-center gap-6">
            <span>build 2411.30</span>
            <span>region us-west-2</span>
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-emerald-500" /> all systems nominal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
