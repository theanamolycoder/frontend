"""Evidence, timeline, correlations, conflicts, graph, code, replay, detector runtime — hero case data."""

INV_ID = "INV-2411-0142"

EVIDENCE = {
    INV_ID: [
        {"id": "ev_142_01", "subsystem": "PCRE", "title": "Large paste event · 62 lines", "summary": "Single-shot paste replacing entire BFS loop, then no further edits to that region.", "explanation": "PCRE reconstructed the paste from clipboard telemetry. Origin marked as external (non-editor). Paste velocity: 6.4 MB/s implies system-level clipboard.", "severity": "high", "confidence": 0.94, "polarity": "incriminating", "timestamp": "2025-11-28T23:19:14-08:00", "correlationGroup": "cg_142_A", "metadata": {"lines": 62, "chars": 1843, "source": "external", "velocity": "6.4MB/s"}},
        {"id": "ev_142_02", "subsystem": "PCRE", "title": "Second paste · 19 lines", "summary": "Paste of helper function reconstructBFSPath. Boilerplate similarity 0.91 with cluster-B corpus.", "explanation": "Content mirrored an implementation seen previously in 4 flagged submissions from Fall 2024.", "severity": "medium", "confidence": 0.81, "polarity": "incriminating", "timestamp": "2025-11-28T23:27:55-08:00", "correlationGroup": "cg_142_A", "metadata": {"lines": 19, "chars": 512, "source": "external"}},
        {"id": "ev_142_03", "subsystem": "USI", "title": "AST match · 0.87 with cluster-B", "summary": "Abstract syntax tree overlap with 3 prior submissions in cluster-B.", "explanation": "Structural fingerprint of BFS loop, visited-set handling, and path reconstruction matches 3 archived submissions. Variable naming diverges, but control flow is isomorphic.", "severity": "high", "confidence": 0.87, "polarity": "incriminating", "timestamp": "2025-11-30T14:12:00-08:00", "correlationGroup": "cg_142_A", "metadata": {"cluster": "B", "matches": 3, "method": "AST-canonicalized"}},
        {"id": "ev_142_04", "subsystem": "BIE", "title": "Absent debugging cycles", "summary": "Zero test-run → edit → test-run cycles during BFS section authoring.", "explanation": "BIE observed 2 compile events (both successful, post-paste) and 0 iterative refinement loops. Median student on this problem: 11 debugging cycles.", "severity": "medium", "confidence": 0.78, "polarity": "incriminating", "timestamp": "2025-11-28T23:32:10-08:00", "correlationGroup": "cg_142_A", "metadata": {"cycles": 0, "medianCohort": 11}},
        {"id": "ev_142_05", "subsystem": "SCE", "title": "Focus loss during authoring", "summary": "8 tab-switch events in the 4 minutes before Paste #1.", "explanation": "Browser tab focus lost 8 times, average duration 47s. Correlated in time with initial paste event.", "severity": "medium", "confidence": 0.72, "polarity": "incriminating", "timestamp": "2025-11-28T23:15:04-08:00", "correlationGroup": "cg_142_B", "metadata": {"events": 8, "avgDurationSec": 47}},
        {"id": "ev_142_06", "subsystem": "SCE", "title": "Late-night, tight window", "summary": "Session opened 23:04, submitted 23:41 — 37 min total.", "explanation": "Session duration is in the 5th percentile relative to cohort completion time (median 2h 06m).", "severity": "low", "confidence": 0.65, "polarity": "incriminating", "timestamp": "2025-11-28T23:04:00-08:00", "correlationGroup": "cg_142_B", "metadata": {"duration": "37m", "percentile": 5}},
        {"id": "ev_142_07", "subsystem": "USI", "title": "Concept fingerprint · partial match", "summary": "Uses `unordered_set` for visited tracking, matching cohort-standard idiom.", "explanation": "Neutral: this idiom is taught in lecture and appears in ~62% of cohort submissions.", "severity": "low", "confidence": 0.42, "polarity": "neutral", "timestamp": "2025-11-30T14:12:00-08:00", "correlationGroup": None, "metadata": {"idiom": "unordered_set-visited", "cohortShare": 0.62}},
        {"id": "ev_142_08", "subsystem": "BIE", "title": "Natural typing · queue setup", "summary": "Queue initialization (lines 12–24) shows organic keystroke cadence and 3 self-corrections.", "explanation": "Median inter-keystroke interval 148ms with 3 backspace-heavy corrections. Consistent with student's 30-day baseline.", "severity": "low", "confidence": 0.88, "polarity": "exonerating", "timestamp": "2025-11-28T23:08:22-08:00", "correlationGroup": "cg_142_C", "metadata": {"keystrokes": 411, "corrections": 3, "baselineMatch": True}},
        {"id": "ev_142_09", "subsystem": "BIE", "title": "Consistent style · variable names", "summary": "Variable naming (`ladder`, `neighbors`, `curr`) matches student's prior 6 submissions.", "explanation": "IFI fingerprint on identifiers stable at 0.79 similarity with student's historical corpus.", "severity": "low", "confidence": 0.79, "polarity": "exonerating", "timestamp": "2025-11-30T14:12:00-08:00", "correlationGroup": "cg_142_C", "metadata": {"identifierStability": 0.79}},
        {"id": "ev_142_10", "subsystem": "SCE", "title": "Local test runs prior to paste", "summary": "4 command-line invocations of `./wordladder` observed during first 20 minutes.", "explanation": "Terminal telemetry shows student ran the executable 4 times with varied inputs before the first paste event.", "severity": "low", "confidence": 0.83, "polarity": "exonerating", "timestamp": "2025-11-28T23:14:33-08:00", "correlationGroup": "cg_142_C", "metadata": {"runs": 4, "inputs": ["cat/dog", "code/data", "log/gum", "smart/brain"]}},
        {"id": "ev_142_11", "subsystem": "BIE", "title": "Debugging pattern · shortestPath()", "summary": "Iterative refinement observed on shortestPath (lines 42–58): 6 edit-test cycles.", "explanation": "This region contradicts the low-debugging signal on BFS. Student clearly engaged with algorithm design here.", "severity": "low", "confidence": 0.86, "polarity": "exonerating", "timestamp": "2025-11-28T23:22:14-08:00", "correlationGroup": "cg_142_C", "metadata": {"region": "shortestPath", "cycles": 6}},
        {"id": "ev_142_12", "subsystem": "USI", "title": "Divergent test cases", "summary": "Custom test in `main()` uses input strings not present in any archived submission.", "explanation": "Test scaffolding (lines 74–92) is unique to this submission and reflects independent thinking.", "severity": "low", "confidence": 0.71, "polarity": "exonerating", "timestamp": "2025-11-30T14:12:00-08:00", "correlationGroup": None, "metadata": {"uniqueTests": 5}},
        {"id": "ev_142_13", "subsystem": "PCRE", "title": "Paste #2 replaced without edits", "summary": "After Paste #2, no keystrokes recorded in that region until submission.", "explanation": "Contrast with Paste #1 which student later modified 3 times.", "severity": "medium", "confidence": 0.69, "polarity": "incriminating", "timestamp": "2025-11-28T23:27:55-08:00", "correlationGroup": "cg_142_A", "metadata": {"editsAfter": 0}},
        {"id": "ev_142_14", "subsystem": "IFI", "title": "Fingerprint drift · 0.28", "summary": "Stylistic drift from 30-day baseline. Whitespace and brace style shifted.", "explanation": "Detector notes: IFI model retrain due 2025-12-05. Result confidence flagged as moderate.", "severity": "medium", "confidence": 0.54, "polarity": "incriminating", "timestamp": "2025-11-30T14:12:00-08:00", "correlationGroup": "cg_142_A", "metadata": {"drift": 0.28, "baseline": "30d"}},
    ]
}

TIMELINE = {
    INV_ID: [
        {"t": "23:04:00", "type": "session_start", "label": "Session opened", "detail": "wordladder.cpp · workspace", "severity": "info"},
        {"t": "23:04:12", "type": "focus_gain", "label": "Editor focused", "severity": "info"},
        {"t": "23:05:44", "type": "typing", "label": "Typing burst · file header, includes", "detail": "62 keystrokes · 1m 08s", "severity": "info"},
        {"t": "23:07:22", "type": "compile", "label": "Compile · success", "detail": "make wordladder · 1.4s", "severity": "success"},
        {"t": "23:08:22", "type": "typing", "label": "Natural cadence · queue setup (L12–L24)", "detail": "411 keystrokes · 148ms median IKI", "severity": "success"},
        {"t": "23:11:03", "type": "focus_loss", "label": "Focus lost (tab switch)", "detail": "39s away", "severity": "warning"},
        {"t": "23:11:42", "type": "focus_gain", "label": "Focus regained", "severity": "info"},
        {"t": "23:14:33", "type": "terminal", "label": "Test run · ./wordladder cat dog", "detail": "output: cat cot cog dog", "severity": "info"},
        {"t": "23:15:04", "type": "focus_loss", "label": "Focus lost (7 tab-switches in 4m)", "detail": "avg 47s", "severity": "warning"},
        {"t": "23:19:14", "type": "paste", "label": "PASTE #1 · 62 lines", "detail": "BFS loop · external clipboard · 6.4MB/s", "severity": "critical"},
        {"t": "23:19:22", "type": "compile", "label": "Compile · 1 warning", "detail": "unused variable 'best'", "severity": "warning"},
        {"t": "23:22:14", "type": "typing", "label": "Debugging · shortestPath (L42–L58)", "detail": "6 iterative edits", "severity": "success"},
        {"t": "23:24:01", "type": "terminal", "label": "Test run · ./wordladder code data", "severity": "info"},
        {"t": "23:27:55", "type": "paste", "label": "PASTE #2 · 19 lines", "detail": "reconstructBFSPath helper · external", "severity": "critical"},
        {"t": "23:28:02", "type": "compile", "label": "Compile · success", "severity": "success"},
        {"t": "23:32:10", "type": "idle", "label": "Idle · 6m 12s (no keystrokes)", "severity": "warning"},
        {"t": "23:38:22", "type": "typing", "label": "Final edits · test scaffolding", "detail": "97 keystrokes", "severity": "info"},
        {"t": "23:40:44", "type": "compile", "label": "Compile · success", "severity": "success"},
        {"t": "23:41:12", "type": "submit", "label": "Submission finalized", "detail": "148 LOC · signed hash 9e2a…c1f4", "severity": "info"},
    ]
}

CORRELATIONS = {
    INV_ID: [
        {"id": "cg_142_A", "name": "Cluster-B paste-similarity chain", "polarity": "incriminating", "strength": 0.86, "evidenceIds": ["ev_142_01", "ev_142_02", "ev_142_03", "ev_142_04", "ev_142_13", "ev_142_14"], "narrative": "Two external paste events introduce 61% of BFS logic; AST match with cluster-B archives; zero iterative debugging on pasted regions; stylistic drift from student's baseline.", "subsystems": ["PCRE", "USI", "BIE", "IFI"]},
        {"id": "cg_142_B", "name": "Session context anomalies", "polarity": "incriminating", "strength": 0.61, "evidenceIds": ["ev_142_05", "ev_142_06"], "narrative": "8 tab-switches immediately preceding Paste #1, tight 37-minute session in the 5th percentile of cohort completion time.", "subsystems": ["SCE"]},
        {"id": "cg_142_C", "name": "Independent authorship signals", "polarity": "exonerating", "strength": 0.78, "evidenceIds": ["ev_142_08", "ev_142_09", "ev_142_10", "ev_142_11", "ev_142_12"], "narrative": "Consistent typing cadence and identifier style with historical baseline; 4 pre-paste terminal runs; 6-cycle debugging of shortestPath; 5 unique test cases in main().", "subsystems": ["BIE", "USI", "SCE"]},
    ]
}

CONFLICTS = {
    INV_ID: [
        {"id": "cf_142_1", "title": "Debugging discipline · region-dependent", "description": "BIE reports absent debugging cycles on the BFS loop (incriminating) yet strong 6-cycle debugging on shortestPath (exonerating). Same submission, opposing signals.", "leftEvidenceId": "ev_142_04", "rightEvidenceId": "ev_142_11", "resolution": "unresolved"}
    ]
}

GRAPHS = {
    INV_ID: {
        "nodes": [
            {"id": "n_student", "kind": "student", "label": "Marcus Rowe", "sub": "stu_02H9CX", "x": 0.08, "y": 0.5},
            {"id": "n_submission", "kind": "submission", "label": "wordladder.cpp v7", "sub": "148 LOC", "x": 0.28, "y": 0.5},
            {"id": "n_paste1", "kind": "evidence", "polarity": "incriminating", "label": "Paste #1 · 62L", "sub": "PCRE", "x": 0.5, "y": 0.14},
            {"id": "n_paste2", "kind": "evidence", "polarity": "incriminating", "label": "Paste #2 · 19L", "sub": "PCRE", "x": 0.5, "y": 0.26},
            {"id": "n_usi", "kind": "evidence", "polarity": "incriminating", "label": "AST match 0.87", "sub": "USI", "x": 0.5, "y": 0.38},
            {"id": "n_bie_neg", "kind": "evidence", "polarity": "incriminating", "label": "0 debug cycles", "sub": "BIE", "x": 0.5, "y": 0.5},
            {"id": "n_sce_focus", "kind": "evidence", "polarity": "incriminating", "label": "8 focus-losses", "sub": "SCE", "x": 0.5, "y": 0.62},
            {"id": "n_typing_ok", "kind": "evidence", "polarity": "exonerating", "label": "Natural typing", "sub": "BIE", "x": 0.5, "y": 0.74},
            {"id": "n_terminal_ok", "kind": "evidence", "polarity": "exonerating", "label": "4 pre-paste runs", "sub": "SCE", "x": 0.5, "y": 0.86},
            {"id": "n_cg_A", "kind": "correlation", "polarity": "incriminating", "label": "CG-A · Cluster-B chain", "sub": "0.86", "x": 0.75, "y": 0.24},
            {"id": "n_cg_B", "kind": "correlation", "polarity": "incriminating", "label": "CG-B · Session anomalies", "sub": "0.61", "x": 0.75, "y": 0.5},
            {"id": "n_cg_C", "kind": "correlation", "polarity": "exonerating", "label": "CG-C · Independent authorship", "sub": "0.78", "x": 0.75, "y": 0.78},
            {"id": "n_inv", "kind": "investigation", "label": "INV-2411-0142", "sub": "conf 0.71", "x": 0.93, "y": 0.5},
        ],
        "edges": [
            {"s": "n_student", "t": "n_submission"},
            {"s": "n_submission", "t": "n_paste1"},
            {"s": "n_submission", "t": "n_paste2"},
            {"s": "n_submission", "t": "n_usi"},
            {"s": "n_submission", "t": "n_bie_neg"},
            {"s": "n_submission", "t": "n_sce_focus"},
            {"s": "n_submission", "t": "n_typing_ok"},
            {"s": "n_submission", "t": "n_terminal_ok"},
            {"s": "n_paste1", "t": "n_cg_A"},
            {"s": "n_paste2", "t": "n_cg_A"},
            {"s": "n_usi", "t": "n_cg_A"},
            {"s": "n_bie_neg", "t": "n_cg_A"},
            {"s": "n_sce_focus", "t": "n_cg_B"},
            {"s": "n_typing_ok", "t": "n_cg_C"},
            {"s": "n_terminal_ok", "t": "n_cg_C"},
            {"s": "n_cg_A", "t": "n_inv"},
            {"s": "n_cg_B", "t": "n_inv"},
            {"s": "n_cg_C", "t": "n_inv"},
        ],
    }
}

DETECTOR_RUNTIME = {
    INV_ID: {
        "USI":  {"latencyMs": 214, "evidenceProduced": 3, "confidence": 0.87, "warnings": []},
        "PCRE": {"latencyMs": 88,  "evidenceProduced": 3, "confidence": 0.91, "warnings": []},
        "SCE":  {"latencyMs": 62,  "evidenceProduced": 3, "confidence": 0.79, "warnings": ["Focus-loss telemetry sampling reduced 12%"]},
        "BIE":  {"latencyMs": 176, "evidenceProduced": 3, "confidence": 0.82, "warnings": []},
        "IFI":  {"latencyMs": 305, "evidenceProduced": 1, "confidence": 0.54, "warnings": ["Model retrain recommended"]},
    }
}
