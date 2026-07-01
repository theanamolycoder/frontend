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

## Architecture

### Backend (`/app/backend`)
FastAPI + Motor (async MongoDB). All routes under `/api`. Idempotent seed on startup from `seed_core.py`, `seed_evidence.py`, `seed_code.py`.

Collections: `students`, `assignments`, `questions`, `teachers`, `detectors`, `saved_views`, `investigations`, `evidence`, `timeline`, `correlations`, `conflicts`, `graphs`, `code`, `replay`, `detector_runtime`, `attachments`, `audit`.

Endpoints:
- Reference: `GET /api/{detectors,students,students/{id},assignments,questions,saved-views,teachers,health}`
- Investigations: `GET /api/investigations?status=&risk=&q=` (searches id, submissionId, tags, and joined student name/number), `GET /api/investigations/{id}`, plus per-case `.../evidence`, `.../timeline`, `.../correlations`, `.../conflicts`, `.../graph`, `.../code`, `.../replay`, `.../detector-runtime`, `.../attachments`
- Mutations: `POST /api/investigations/{id}/decision`, `POST /api/investigations/bulk` (actions: pin/unpin/escalate/dismiss), `POST /api/investigations/{id}/attachments`, `DELETE /api/investigations/{id}/attachments/{att_id}`
- Legacy `/api/status` retained for template compat

### Frontend (`/app/frontend`)
React 19, React Query (TanStack) for all data, react-router 7, Tailwind, shadcn primitives, lucide-react, sonner.

- `/src/api/client.js` — axios instance bound to `REACT_APP_BACKEND_URL`
- `/src/api/hooks.js` — React Query hooks for every route (`useInvestigations`, `useInvestigation`, `useEvidence`, `useTimeline`, `useCorrelations`, `useConflicts`, `useGraph`, `useCode`, `useReplay`, `useDetectorRuntime`, `useAttachments`, `useRecordDecision`, `useBulkAction`, `useUploadAttachment`, `useDeleteAttachment`)
- `/src/api/reference.js` — `useReferenceData()` gives `studentsById / assignmentsById / questionsById / teachersById / detectorsById` synchronous lookups
- Loading skeletons per tab + top-level workspace loader + backend-unreachable fallback
- Route-level `ErrorBoundary` wrapping tab content — `data-testid="error-boundary"` always in DOM

Themes: `ThemeContext` (localStorage-persisted, `dark` class on `<html>`), CSS tokens in `index.css` for dark + light using slate/gray/blue/emerald/amber/red. Typography IBM Plex Sans + JetBrains Mono.

## Iterations
1. **Iteration 1**: Full prototype with mock data. 100% frontend pass, 0 console errors.
2. **Iteration 2**: Wired to real backend (FastAPI + MongoDB), added:
   - Multi-case tab close (×) affordance (`data-testid=case-tab-close-{id}`)
   - Route-level `ErrorBoundary`
   - Queue bulk actions (select mode, `bulk-pin/escalate/dismiss`)
   - Real file-attachment upload/list/delete in Decision workspace
   - Server-side search now joins student names into investigation query
   - Saved-view counts now derived from real backend data
   - Backend pytest suite 25/26 → 26/26 after search fix
3. Test reports at `/app/test_reports/iteration_{1,2}.json`.

## Screens & Components
### Landing (`/`)
Hero, philosophy, 5-detector fleet strip, workflow, three `Launch Teacher Workspace` CTAs, theme toggle.

### Workspace (`/workspace`, `/workspace/:caseId`)
- **Top bar**: home breadcrumb, multi-case tabs with hover-reveal close ×, ⌘K search, shortcuts (`?`), theme toggle, panel toggles, user chip.
- **Left sidebar**: search + status/risk filters, bulk-select mode with pin/escalate/dismiss bar, 6 saved views with live counts, queue sections (Pinned · Open · Escalated · Decided — all default open, collapsible), footer nav.
- **Case header**: student, submission, question, status/risk/evidence-health chips, case confidence bar, evidence split, behavior/similarity/detectors, owner.
- **Right inspector**: student + Signal DNA, Session Health metrics + 4 bar rows, detector fleet cards with version/latency/warnings, compact Decision block.
- **Tabs**:
  1. Timeline — chronological events, narrative, legend.
  2. Evidence — filter by polarity + subsystem + search; grouped cards.
  3. Source Code — syntax-highlighted C++ viewer with paste + similarity highlighting, mode switcher (Similarity/Diff/AST), boilerplate toggle.
  4. Replay — 5-track behavioral timeline, playhead scrubber, speed presets, event tape.
  5. Graph — SVG Palantir-style investigation graph, polarity filters, pan/zoom, node detail panel.
  6. Correlations — incriminating vs counter-evidence groups + conflicts section + reasoning footer.
  7. Decision — 4 verdict cards, reason (10+ chars enforced server-side), notes, real drag-and-drop attachments (upload/delete via API), audit trail preview.
- **Command palette** (⌘K), **Shortcuts sheet** (`?`), **Hotkeys**: 1–7 tab switch, [/] prev-next case, ⌘B left panel, ⌘I right panel.

## Deferred / Next Action Items
- P1: When bulk-dismiss runs on a case that already has a teacher decision, do not clobber it — currently overwrites with generic "Bulk dismissal" reason.
- P2: Real attachment content storage (S3 or GridFS) — currently metadata-only.
- P2: Build Students/Assignments/Analytics pages (sidebar links currently decorative).
- P2: Second-reviewer workflow (button exists but does nothing; wire to `POST /api/investigations/{id}/reviewers`).
- P3: Real audit-trail endpoint (`GET /api/investigations/{id}/audit`) + surface all events in Decision tab.
- P3: Multi-select on evidence for cross-referencing / pinning.
- P3: WebSocket push for live queue updates.

## Files of interest
- Backend: `server.py`, `seed_core.py`, `seed_evidence.py`, `seed_code.py`
- Frontend API: `src/api/{client,hooks,reference}.js`
- Workspace: `src/pages/Workspace.jsx`, `src/components/workspace/*`
- Tests: `/app/backend/tests/backend_test.py` (26 cases), `/app/test_reports/iteration_{1,2}.json`

## Known non-blockers
- Sidebar nav: Students/Assignments/Analytics/Settings are decorative.
- Backend seed re-runs on startup — bulk-action state on `investigations` is reset (attachments and decisions persist because they live on their own collections).
- Saved-view counts approximate the semantics of each view heuristically; exact user-defined-view filters would live in a future `saved_view.filter` schema.
