# CodeMaster Integrity Platform (CIP) — Teacher Investigation Workspace

## Original Problem Statement
Build a premium React prototype of the CodeMaster Teacher Investigation Workspace — an evidence-based investigation platform (NOT a plagiarism checker) for academic integrity in code. Deliverable:
- Landing / entry page with "Launch Teacher Workspace" CTA
- Complete workspace prototype using rich mock data mirroring the real CIP schema (USI, PCRE, SCE, BIE, IFI subsystems)
- Dark mode primary + polished light mode with instant toggle
- Visual quality comparable to Linear, GitHub Security, Stripe, Datadog, Palantir Gotham
- No glassmorphism, no purple, no gaming aesthetics, no unnecessary animations
- Minimum 1920px desktop layout
- Every screen designed so live-backend swap requires minimal UI changes

## Architecture (Prototype — no backend calls)
- **Frontend**: React 19 (CRA + craco), react-router 7, TailwindCSS, shadcn/radix primitives, lucide-react, sonner toasts.
- **Backend**: Untouched (default `/api/status` scaffolding retained). All workspace data comes from mock modules in `/app/frontend/src/data/`.
- **Theming**: `ThemeContext` (`localStorage` persisted, `dark` class on `<html>`), CSS tokens in `index.css` for dark + light palettes using slate/gray/blue/emerald/amber/red (no purple, no gradients).
- **Typography**: IBM Plex Sans (UI) + JetBrains Mono (code / IDs / kbd hints).

## Mock Data Schema (mirrors CIP contracts)
- `mockCore.js` — `STUDENTS`, `ASSIGNMENTS`, `QUESTIONS`, `DETECTORS` (USI/PCRE/SCE/BIE/IFI health), `SAVED_VIEWS`, `TEACHERS`.
- `mockInvestigations.js` — 7 investigations across all statuses (open, in_review, decided, dismissed, escalated) and risk levels, with `caseConfidence`, `evidenceHealth`, `evidenceCount`, `incriminatingCount`, `exoneratingCount`, `behaviorScore`, `similarityScore`, contributing detectors, correlation counts, prior history, submission metadata.
- `mockEvidence.js` — 14 evidence records for hero case, each with subsystem, severity, confidence, polarity (`incriminating|exonerating|neutral`), timestamp, correlation group, metadata, and human-readable explanation. Full session timeline events.
- `mockCorrelations.js` — 3 correlation groups (incriminating + counter-evidence), 1 named conflict, Palantir-style graph (nodes/edges normalized 0–1), per-case detector runtime (latency, evidence produced, confidence, warnings).
- `mockCode.js` — full C++ source (wordladder.cpp), reference cluster-B archive for diff, boilerplate line map, paste + similarity regions, and 24-event behavioral replay track (37m 12s).

## Screens & Components Implemented
### Landing (`/`)
- Hero, prop grid (6 evidence-first principles), 5-detector strip, 5-step workflow, footer status bar.
- "Launch Teacher Workspace" CTAs (`landing-launch-cta`, `-nav`, `-footer`).
- Theme toggle (`landing-theme-toggle`).

### Workspace (`/workspace`, `/workspace/:caseId`)
- **Top bar**: home breadcrumb, multi-case tabs, ⌘K search, shortcuts button, theme toggle, panel toggles, user chip.
- **Left sidebar**: local search + status/risk filters, 6 saved views, queue sections (Pinned · Open · Escalated · Decided) with sparkline + detector tags + evidence counts, footer nav (Students/Assignments/Analytics/Settings).
- **Case header**: student, submission, assignment, question, status/risk/evidence-health chips, case confidence bar, evidence split (incriminating vs counter), behavior score, similarity, detectors, owner, action buttons.
- **Right inspector**: student profile + Signal DNA strip (30 bars), Session Health metrics + 4 bar rows (typing cadence, debug discipline, focus stability, paste frequency), detector fleet cards with version/latency/warnings, compact Decision block.
- **Tabs**:
  1. **Timeline** — chronological session events + narrative + legend.
  2. **Evidence** — filter (all/incriminating/counter), subsystem select, search; grouped by detector; expandable cards with metadata.
  3. **Source Code** — line-numbered viewer with C++ syntax highlighting, paste-region + similarity highlighting, mode switcher (Similarity | Diff · cluster-B | AST overlap), boilerplate toggle.
  4. **Replay** — 5-track timeline (keystrokes/pastes/focus/compile-run/system), playhead scrubber, play controls, speed presets, event tape with jump-to.
  5. **Graph** — SVG Palantir-style graph (Student → Submission → Evidence → Correlation → Investigation), polarity filters, drag-to-pan, zoom, click-to-detail.
  6. **Correlations** — incriminating vs counter-evidence groups side by side with strength bars and subsystem tags; conflicts section (never hidden); case reasoning footer.
  7. **Decision** — 4-verdict grid (approve/dismiss/escalate/override), reason (required 10+ chars) + private notes + attachments dropzone, audit trail preview, discipline reminder.
- **Command palette** (⌘K / Ctrl+K / topbar-search): searches cases, students, assignments, saved views, and commands; arrow keys + enter + escape.
- **Shortcuts sheet** (`?` or topbar-shortcuts).
- **Hotkeys**: 1–7 tab switch, [ / ] prev-next case, ⌘B left panel, ⌘I right panel, ⌘K palette, `?` shortcuts.

## Testing
- Test agent iteration 1: 100% frontend pass across 20 scenarios, zero console errors/warnings.
- Report: `/app/test_reports/iteration_1.json`.
- Verified selectors documented for future iterations.

## Deferred / Next Action Items
- P1: Add "close" (×) affordance on multi-case tabs (currently only opens, no close).
- P1: Add route-level error boundary (`ErrorBoundary` wrapping each tab).
- P2: Wire mock data to the real CIP backend once available — component tree already mirrors the schema, so swap = replace data hooks.
- P2: Add "Student" and "Assignment" pages (currently sidebar links are decorative).
- P2: Backend endpoints for investigation/evidence/correlations (FastAPI + Mongo) — swap mocks module-by-module.
- P3: Bulk actions on the queue (multi-select escalate/dismiss).
- P3: Real audio/video attachment support in Decision workspace.

## Known non-blockers
- Backend serves only the default status route; not touched in this scope.
- Case tab list grows without close button.
- Some sidebar nav (Students/Assignments/Analytics/Settings) are decorative.
