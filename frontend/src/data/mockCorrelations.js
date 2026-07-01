// Correlation groups, conflicts, counter-evidence bundles, graph structure

export const CORRELATIONS = {
  "INV-2411-0142": [
    {
      id: "cg_142_A",
      name: "Cluster-B paste-similarity chain",
      polarity: "incriminating",
      strength: 0.86,
      evidenceIds: ["ev_142_01", "ev_142_02", "ev_142_03", "ev_142_04", "ev_142_13", "ev_142_14"],
      narrative:
        "Two external paste events introduce 61% of BFS logic; AST match with cluster-B archives; zero iterative debugging on pasted regions; stylistic drift from student's baseline.",
      subsystems: ["PCRE", "USI", "BIE", "IFI"],
    },
    {
      id: "cg_142_B",
      name: "Session context anomalies",
      polarity: "incriminating",
      strength: 0.61,
      evidenceIds: ["ev_142_05", "ev_142_06"],
      narrative:
        "8 tab-switches immediately preceding Paste #1, tight 37-minute session in the 5th percentile of cohort completion time.",
      subsystems: ["SCE"],
    },
    {
      id: "cg_142_C",
      name: "Independent authorship signals",
      polarity: "exonerating",
      strength: 0.78,
      evidenceIds: ["ev_142_08", "ev_142_09", "ev_142_10", "ev_142_11", "ev_142_12"],
      narrative:
        "Consistent typing cadence and identifier style with historical baseline; 4 pre-paste terminal runs; 6-cycle debugging of shortestPath; 5 unique test cases in main().",
      subsystems: ["BIE", "USI", "SCE"],
    },
  ],
};

export const CONFLICTS = {
  "INV-2411-0142": [
    {
      id: "cf_142_1",
      title: "Debugging discipline · region-dependent",
      description:
        "BIE reports absent debugging cycles on the BFS loop (incriminating) yet strong 6-cycle debugging on shortestPath (exonerating). Same submission, opposing signals.",
      leftEvidenceId: "ev_142_04",
      rightEvidenceId: "ev_142_11",
      resolution: "unresolved",
    },
  ],
};

// Palantir-style graph nodes and edges (positions are 0–1 normalized)
export const GRAPHS = {
  "INV-2411-0142": {
    nodes: [
      { id: "n_student", kind: "student", label: "Marcus Rowe", sub: "stu_02H9CX", x: 0.08, y: 0.5 },
      { id: "n_submission", kind: "submission", label: "wordladder.cpp v7", sub: "148 LOC", x: 0.28, y: 0.5 },

      // Evidence
      { id: "n_paste1", kind: "evidence", polarity: "incriminating", label: "Paste #1 · 62L", sub: "PCRE", x: 0.5, y: 0.14 },
      { id: "n_paste2", kind: "evidence", polarity: "incriminating", label: "Paste #2 · 19L", sub: "PCRE", x: 0.5, y: 0.26 },
      { id: "n_usi", kind: "evidence", polarity: "incriminating", label: "AST match 0.87", sub: "USI", x: 0.5, y: 0.38 },
      { id: "n_bie_neg", kind: "evidence", polarity: "incriminating", label: "0 debug cycles", sub: "BIE", x: 0.5, y: 0.5 },
      { id: "n_sce_focus", kind: "evidence", polarity: "incriminating", label: "8 focus-losses", sub: "SCE", x: 0.5, y: 0.62 },
      { id: "n_typing_ok", kind: "evidence", polarity: "exonerating", label: "Natural typing", sub: "BIE", x: 0.5, y: 0.74 },
      { id: "n_terminal_ok", kind: "evidence", polarity: "exonerating", label: "4 pre-paste runs", sub: "SCE", x: 0.5, y: 0.86 },

      // Correlation groups
      { id: "n_cg_A", kind: "correlation", polarity: "incriminating", label: "CG-A · Cluster-B chain", sub: "0.86", x: 0.75, y: 0.24 },
      { id: "n_cg_B", kind: "correlation", polarity: "incriminating", label: "CG-B · Session anomalies", sub: "0.61", x: 0.75, y: 0.5 },
      { id: "n_cg_C", kind: "correlation", polarity: "exonerating", label: "CG-C · Independent authorship", sub: "0.78", x: 0.75, y: 0.78 },

      // Investigation
      { id: "n_inv", kind: "investigation", label: "INV-2411-0142", sub: "conf 0.71", x: 0.93, y: 0.5 },
    ],
    edges: [
      { s: "n_student", t: "n_submission" },
      { s: "n_submission", t: "n_paste1" },
      { s: "n_submission", t: "n_paste2" },
      { s: "n_submission", t: "n_usi" },
      { s: "n_submission", t: "n_bie_neg" },
      { s: "n_submission", t: "n_sce_focus" },
      { s: "n_submission", t: "n_typing_ok" },
      { s: "n_submission", t: "n_terminal_ok" },
      { s: "n_paste1", t: "n_cg_A" },
      { s: "n_paste2", t: "n_cg_A" },
      { s: "n_usi", t: "n_cg_A" },
      { s: "n_bie_neg", t: "n_cg_A" },
      { s: "n_sce_focus", t: "n_cg_B" },
      { s: "n_typing_ok", t: "n_cg_C" },
      { s: "n_terminal_ok", t: "n_cg_C" },
      { s: "n_cg_A", t: "n_inv" },
      { s: "n_cg_B", t: "n_inv" },
      { s: "n_cg_C", t: "n_inv" },
    ],
  },
};

// Detector runtime health per case
export const DETECTOR_RUNTIME = {
  "INV-2411-0142": {
    USI: { latencyMs: 214, evidenceProduced: 3, confidence: 0.87, warnings: [] },
    PCRE: { latencyMs: 88, evidenceProduced: 3, confidence: 0.91, warnings: [] },
    SCE: { latencyMs: 62, evidenceProduced: 3, confidence: 0.79, warnings: ["Focus-loss telemetry sampling reduced 12%"] },
    BIE: { latencyMs: 176, evidenceProduced: 3, confidence: 0.82, warnings: [] },
    IFI: { latencyMs: 305, evidenceProduced: 1, confidence: 0.54, warnings: ["Model retrain recommended"] },
  },
};

export function getCorrelations(invId) {
  return CORRELATIONS[invId] || [];
}
export function getConflicts(invId) {
  return CONFLICTS[invId] || [];
}
export function getGraph(invId) {
  return GRAPHS[invId] || { nodes: [], edges: [] };
}
export function getDetectorRuntime(invId) {
  return DETECTOR_RUNTIME[invId] || {};
}
