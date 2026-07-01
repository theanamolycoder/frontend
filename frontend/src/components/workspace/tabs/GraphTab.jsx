import { useEffect, useMemo, useRef, useState } from "react";
import { useGraph } from "@/api/hooks";
import { useReferenceData } from "@/api/reference";
import { cn } from "@/lib/utils";
import { Plus, Minus, Maximize2, Filter, Loader2 } from "lucide-react";

const NODE_STYLES = {
  student: { fill: "hsl(var(--card))", stroke: "hsl(217 91% 60%)", label: "Student", shape: "circle" },
  submission: { fill: "hsl(var(--card))", stroke: "hsl(var(--border))", label: "Submission", shape: "square" },
  evidence: { fill: "hsl(var(--card))", stroke: "hsl(32 94% 55%)", label: "Evidence", shape: "square" },
  correlation: { fill: "hsl(var(--card))", stroke: "hsl(217 91% 60%)", label: "Correlation", shape: "hex" },
  investigation: { fill: "hsl(var(--card))", stroke: "hsl(var(--foreground))", label: "Investigation", shape: "square" },
};

export default function GraphTab({ inv }) {
  const q = useGraph(inv.id);
  const graph = q.data || { nodes: [], edges: [] };
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState({ incriminating: true, exonerating: true });
  const svgRef = useRef();
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, px: 0, py: 0 });

  // container size — assume 1200x600 viewbox
  const W = 1200;
  const H = 600;

  const nodesFiltered = useMemo(() => {
    return graph.nodes.filter((n) => {
      if (n.kind !== "evidence" && n.kind !== "correlation") return true;
      if (n.polarity === "incriminating" && !filter.incriminating) return false;
      if (n.polarity === "exonerating" && !filter.exonerating) return false;
      return true;
    });
  }, [graph.nodes, filter]);

  const nodeIds = new Set(nodesFiltered.map((n) => n.id));
  const edgesFiltered = graph.edges.filter((e) => nodeIds.has(e.s) && nodeIds.has(e.t));

  const nodeById = useMemo(() => Object.fromEntries(nodesFiltered.map((n) => [n.id, n])), [nodesFiltered]);

  const onMouseDown = (e) => {
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onMouseMove = (e) => {
    if (!dragging) return;
    setPan({ x: dragStart.current.px + (e.clientX - dragStart.current.x), y: dragStart.current.py + (e.clientY - dragStart.current.y) });
  };
  const onMouseUp = () => setDragging(false);

  return (
    <div className="flex flex-col h-full" data-testid="tab-graph">
      <div className="border-b border-border px-6 py-3 flex-none flex items-center gap-2">
        <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mr-2">Investigation graph</div>
        <button onClick={() => setFilter((f) => ({ ...f, incriminating: !f.incriminating }))} className={cn("border border-border px-2 py-1 text-[11px] font-mono", filter.incriminating ? "text-red-500" : "text-muted-foreground line-through")} data-testid="graph-filter-incr">
          incriminating
        </button>
        <button onClick={() => setFilter((f) => ({ ...f, exonerating: !f.exonerating }))} className={cn("border border-border px-2 py-1 text-[11px] font-mono", filter.exonerating ? "text-emerald-500" : "text-muted-foreground line-through")} data-testid="graph-filter-exon">
          counter-evidence
        </button>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))} className="w-7 h-7 border border-border flex items-center justify-center hover:bg-secondary"><Minus className="w-3 h-3" /></button>
          <span className="text-[11px] font-mono w-14 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))} className="w-7 h-7 border border-border flex items-center justify-center hover:bg-secondary"><Plus className="w-3 h-3" /></button>
          <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="w-7 h-7 border border-border flex items-center justify-center hover:bg-secondary"><Maximize2 className="w-3 h-3" /></button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 min-h-0">
        <div
          className="col-span-9 relative overflow-hidden bg-background grid-bg-fine"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-full"
            preserveAspectRatio="xMidYMid meet"
            style={{ cursor: dragging ? "grabbing" : "grab" }}
          >
            <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
              {/* edges */}
              {edgesFiltered.map((e, i) => {
                const s = nodeById[e.s];
                const t = nodeById[e.t];
                if (!s || !t) return null;
                const x1 = s.x * W;
                const y1 = s.y * H;
                const x2 = t.x * W;
                const y2 = t.y * H;
                const mx = (x1 + x2) / 2;
                return (
                  <path
                    key={i}
                    d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                    stroke="hsl(var(--border))"
                    strokeWidth="1"
                    fill="none"
                  />
                );
              })}

              {/* nodes */}
              {nodesFiltered.map((n) => {
                const cx = n.x * W;
                const cy = n.y * H;
                const st = NODE_STYLES[n.kind] || NODE_STYLES.evidence;
                const stroke =
                  n.polarity === "incriminating" ? "hsl(0 72% 55%)" :
                  n.polarity === "exonerating" ? "hsl(158 64% 45%)" :
                  st.stroke;
                const isSel = selected === n.id;

                return (
                  <g
                    key={n.id}
                    onClick={(e) => { e.stopPropagation(); setSelected(n.id); }}
                    style={{ cursor: "pointer" }}
                  >
                    {st.shape === "circle" && (
                      <circle cx={cx} cy={cy} r={22} fill={st.fill} stroke={stroke} strokeWidth={isSel ? 2.5 : 1.5} />
                    )}
                    {st.shape === "square" && (
                      <rect x={cx - 18} y={cy - 18} width={36} height={36} fill={st.fill} stroke={stroke} strokeWidth={isSel ? 2.5 : 1.5} />
                    )}
                    {st.shape === "hex" && (
                      <polygon
                        points={`${cx-20},${cy-6} ${cx-10},${cy-20} ${cx+10},${cy-20} ${cx+20},${cy-6} ${cx+20},${cy+6} ${cx+10},${cy+20} ${cx-10},${cy+20} ${cx-20},${cy+6}`}
                        fill={st.fill}
                        stroke={stroke}
                        strokeWidth={isSel ? 2.5 : 1.5}
                      />
                    )}
                    {/* Kind marker */}
                    <text x={cx} y={cy + 4} textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="hsl(var(--muted-foreground))">
                      {n.sub}
                    </text>
                    {/* Label below */}
                    <text x={cx} y={cy + 40} textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Sans, sans-serif" fill="hsl(var(--foreground))">
                      {n.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Legend */}
          <div className="absolute bottom-3 left-3 flex items-center gap-4 text-[10.5px] font-mono text-muted-foreground bg-background/80 border border-border px-3 py-1.5">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full border border-blue-500" /> student</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 border border-border" /> submission</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 border border-red-500" /> incriminating</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 border border-emerald-500" /> counter</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 border border-foreground" /> investigation</span>
          </div>
        </div>

        {/* Detail panel */}
        <div className="col-span-3 border-l border-border overflow-y-auto thin-scroll">
          {!selected ? (
            <div className="p-6 text-[12px] text-muted-foreground leading-relaxed">
              <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Details</div>
              <p>Click a node to inspect. Drag the canvas to pan; use zoom to focus a subgraph. The graph mirrors the CIP schema: <span className="font-mono">Student → Submission → Evidence → Correlation → Investigation</span>.</p>
            </div>
          ) : (
            <NodeDetail node={graph.nodes.find((n) => n.id === selected)} inv={inv} />
          )}
        </div>
      </div>
    </div>
  );
}

function NodeDetail({ node, inv }) {
  const ref = useReferenceData();
  if (!node) return null;
  const student = ref.studentsById[inv.studentId];

  return (
    <div className="p-5">
      <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-1">{node.kind}</div>
      <div className="text-[15px] font-medium mb-2">{node.label}</div>
      <div className="text-[11.5px] font-mono text-muted-foreground mb-4">{node.sub}</div>

      {node.kind === "evidence" && (
        <div className="border border-border p-3 text-[12px] leading-relaxed">
          Evidence node — see the Evidence tab for the full card, explanation, and metadata. Polarity is marked
          {node.polarity === "incriminating" ? " incriminating." : node.polarity === "exonerating" ? " exonerating." : " neutral."}
        </div>
      )}
      {node.kind === "correlation" && (
        <div className="border border-border p-3 text-[12px] leading-relaxed">
          Correlation group combines multiple evidence nodes into a single narrative with an aggregate strength. See the
          Correlations tab for details.
        </div>
      )}
      {node.kind === "student" && (
        <div className="border border-border p-3 text-[12px] leading-relaxed">
          {student?.name} · {student?.cohort} · {student?.year}. Prior investigations: {student?.priorInvestigations}. Rhythm: {student?.rhythm}.
        </div>
      )}
      {node.kind === "investigation" && (
        <div className="border border-border p-3 text-[12px] leading-relaxed">
          {inv.id} · confidence {Math.round(inv.caseConfidence * 100)}%. Final root aggregates every evidence and correlation
          group in this case.
        </div>
      )}
      {node.kind === "submission" && (
        <div className="border border-border p-3 text-[12px] leading-relaxed">
          Submission root. {inv.linesOfCode} LOC, session duration {inv.sessionDuration}.
        </div>
      )}
    </div>
  );
}
