import { useMemo, useState } from "react";
import { useCode } from "@/api/hooks";
import { cn } from "@/lib/utils";
import { Copy, Eye, EyeOff, GitCompare, FileCode2, ChevronRight, Loader2 } from "lucide-react";

// Basic C++ token highlighter — enough to look like a code viewer
const CPP_KEYWORDS = ["#include","using","namespace","std","if","else","while","for","return","auto","const","void","bool","true","false","int","string","size_t","char","struct","break","continue","cerr","cout","cin","endl"];
const TYPES = ["vector","queue","unordered_set","unordered_map","string","ifstream","ofstream","size_t"];

// Tokenize a single line, then emit HTML — avoids the class-attribute collision problem
function highlight(line) {
  const parts = [];
  let i = 0;
  const push = (cls, text) => parts.push(cls ? `<span class="${cls}">${escapeHtml(text)}</span>` : escapeHtml(text));
  while (i < line.length) {
    const ch = line[i];
    // line comment
    if (ch === "/" && line[i + 1] === "/") {
      push("text-muted-foreground", line.slice(i));
      break;
    }
    // string literal "..."
    if (ch === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') j++;
      push("text-emerald-400", line.slice(i, Math.min(j + 1, line.length)));
      i = j + 1;
      continue;
    }
    // char literal '...'
    if (ch === "'" ) {
      let j = i + 1;
      while (j < line.length && line[j] !== "'") j++;
      push("text-emerald-400", line.slice(i, Math.min(j + 1, line.length)));
      i = j + 1;
      continue;
    }
    // number
    if (/\d/.test(ch)) {
      let j = i;
      while (j < line.length && /[\d.]/.test(line[j])) j++;
      push("text-amber-500", line.slice(i, j));
      i = j;
      continue;
    }
    // preprocessor / word
    if (/[A-Za-z_#]/.test(ch)) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_#]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (CPP_KEYWORDS.includes(word)) push("text-blue-400", word);
      else if (TYPES.includes(word)) push("text-amber-400", word);
      else push(null, word);
      i = j;
      continue;
    }
    // default single char
    push(null, ch);
    i++;
  }
  return parts.join("");
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function SourceCodeTab({ inv }) {
  const q = useCode(inv.id);
  const code = q.data;
  const [showBoilerplate, setShowBoilerplate] = useState(false);
  const [mode, setMode] = useState("similarity"); // similarity | diff | ast

  const boilerplate = useMemo(() => new Set(code?.boilerplateLines || []), [code]);

  if (q.isLoading) {
    return <div className="p-10 text-muted-foreground text-[12px] flex items-center gap-2" data-testid="tab-source"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading source…</div>;
  }
  if (!code) {
    return <div className="p-10 text-muted-foreground" data-testid="tab-source">No source available.</div>;
  }

  const inRegion = (line, regions) => regions.find((r) => line >= r.from && line <= r.to);

  return (
    <div className="flex flex-col h-full" data-testid="tab-source">
      {/* Toolbar */}
      <div className="border-b border-border px-6 py-3 flex items-center gap-2 flex-none">
        <FileCode2 className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="font-mono text-[12.5px]">{code.filename}</span>
        <span className="text-[11px] text-muted-foreground font-mono">· {code.language} · {code.lines.length} LOC</span>
        <div className="flex border border-border ml-4">
          {[
            { k: "similarity", l: "Similarity" },
            { k: "diff", l: "Diff · cluster-B" },
            { k: "ast", l: "AST overlap" },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setMode(t.k)}
              className={cn("px-3 py-1.5 text-[12px] border-r border-border last:border-r-0",
                mode === t.k ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/40",
              )}
              data-testid={`source-mode-${t.k}`}
            >
              {t.l}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowBoilerplate((s) => !s)}
          className="ml-2 border border-border px-2.5 py-1.5 text-[12px] flex items-center gap-1.5 hover:bg-secondary"
          data-testid="source-toggle-boilerplate"
        >
          {showBoilerplate ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          {showBoilerplate ? "Hide boilerplate" : "Show boilerplate"}
        </button>
        <div className="ml-auto flex items-center gap-2 text-[10.5px] font-mono text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-red-500/30 border border-red-500/60" /> paste region</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-amber-500/30 border border-amber-500/60" /> similarity match</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-muted-foreground/40 border border-muted-foreground/60" /> boilerplate</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden grid grid-cols-12">
        {/* Code */}
        <div className={cn("col-span-8 border-r border-border overflow-y-auto thin-scroll bg-background", mode === "diff" && "col-span-6")}>
          <pre className="text-[12.5px] leading-[1.55] font-mono">
            {code.lines.map((line, i) => {
              const num = i + 1;
              const isBoiler = boilerplate.has(num);
              if (isBoiler && !showBoilerplate) return null;
              const paste = inRegion(num, code.pastedRegions);
              const sim = inRegion(num, code.similarityRegions);
              return (
                <div
                  key={i}
                  className={cn(
                    "flex items-start px-3 hover:bg-secondary/30",
                    paste && "bg-red-500/[0.06]",
                    !paste && sim && "bg-amber-500/[0.08]",
                    isBoiler && "opacity-60",
                  )}
                >
                  <span className="w-12 flex-none text-right pr-4 select-none text-muted-foreground text-[11px] tabular border-r border-border/40">{num}</span>
                  <span
                    className="pl-3 flex-1 whitespace-pre"
                    dangerouslySetInnerHTML={{ __html: highlight(line) || "&nbsp;" }}
                  />
                  {paste && num === paste.from && (
                    <span className="ml-2 flex-none text-[9.5px] font-mono uppercase tracking-widest text-red-500 border border-red-500/30 px-1 py-0">{paste.label}</span>
                  )}
                </div>
              );
            })}
          </pre>
        </div>

        {/* Right side — reference or explanation depending on mode */}
        <div className={cn("col-span-4 overflow-y-auto thin-scroll", mode === "diff" && "col-span-6")}>
          {mode === "diff" ? (
            <div className="h-full">
              <div className="px-4 py-2 border-b border-border text-[11px] font-mono text-muted-foreground bg-secondary/30">
                <GitCompare className="w-3 h-3 inline mr-2" />
                Cluster-B archived match · Fall 2024
              </div>
              <pre className="text-[12.5px] leading-[1.55] font-mono">
                {code.reference.lines.map((line, i) => (
                  <div key={i} className={cn("flex items-start px-3", i >= 9 && i <= 30 && "bg-amber-500/[0.08]")}>
                    <span className="w-10 flex-none text-right pr-3 select-none text-muted-foreground text-[11px] tabular border-r border-border/40">{i + 1}</span>
                    <span
                      className="pl-3 flex-1 whitespace-pre"
                      dangerouslySetInnerHTML={{ __html: highlight(line) || "&nbsp;" }}
                    />
                  </div>
                ))}
              </pre>
            </div>
          ) : mode === "ast" ? (
            <ASTPanel />
          ) : (
            <SimilarityPanel regions={code.similarityRegions} pastes={code.pastedRegions} />
          )}
        </div>
      </div>
    </div>
  );
}

function SimilarityPanel({ regions, pastes }) {
  return (
    <div className="p-4 space-y-4">
      <div>
        <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Similarity regions</div>
        <ul className="space-y-2">
          {regions.map((r, i) => (
            <li key={i} className="border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[12px]">L{r.from}–L{r.to}</span>
                <span className="text-[10.5px] font-mono text-amber-500 border border-amber-500/30 px-1.5 py-0.5">{r.cluster}</span>
              </div>
              <div className="text-[11.5px] text-muted-foreground">AST-normalized similarity <span className="text-foreground tabular font-mono">{Math.round(r.score * 100)}%</span></div>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Paste provenance (PCRE)</div>
        <ul className="space-y-2">
          {pastes.map((p, i) => (
            <li key={i} className="border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[12px]">L{p.from}–L{p.to}</span>
                <span className="text-[10.5px] font-mono uppercase text-red-500 border border-red-500/30 px-1.5 py-0.5">{p.severity}</span>
              </div>
              <div className="text-[11.5px] text-muted-foreground">{p.label}</div>
            </li>
          ))}
        </ul>
      </div>
      <div className="border border-border p-3 text-[11.5px] text-muted-foreground leading-relaxed">
        <span className="text-foreground">Interpretation:</span> similarity alone is insufficient. Correlate against PCRE paste
        provenance, BIE post-paste editing, and student&apos;s IFI baseline.
      </div>
    </div>
  );
}

function ASTPanel() {
  return (
    <div className="p-4">
      <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">AST overlap · shortestPath()</div>
      <div className="border border-border p-3 font-mono text-[11.5px] leading-relaxed bg-background">
        <div>FunctionDecl <span className="text-amber-500">shortestPath</span></div>
        <div className="pl-4">├── ParmVarDecl <span className="text-blue-400">start</span></div>
        <div className="pl-4">├── ParmVarDecl <span className="text-blue-400">end</span></div>
        <div className="pl-4">├── ParmVarDecl <span className="text-blue-400">lex</span></div>
        <div className="pl-4">└── CompoundStmt</div>
        <div className="pl-8">├── IfStmt <span className="text-emerald-500">// {'!lex.count(end)'}</span></div>
        <div className="pl-8 bg-amber-500/10">├── DeclStmt <span className="text-amber-500">queue&lt;vector&lt;string&gt;&gt;</span> · match</div>
        <div className="pl-8 bg-amber-500/10">├── DeclStmt <span className="text-amber-500">unordered_set&lt;string&gt;</span> visited · match</div>
        <div className="pl-8 bg-amber-500/10">├── WhileStmt · loop body isomorphic · match</div>
        <div className="pl-12 bg-amber-500/10">├── DeclStmt <span className="text-amber-500">path = q.front()</span></div>
        <div className="pl-12 bg-amber-500/10">├── ForStmt neighbors(cur, lex) · match</div>
        <div className="pl-8">└── ReturnStmt</div>
      </div>
      <div className="mt-3 border border-border p-3 text-[11.5px] leading-relaxed">
        Nodes highlighted <span className="text-amber-500">amber</span> matched cluster-B canonical AST (Levenshtein-normalized).
        Identifier names diverge, but structure is isomorphic at depth ≥ 3.
      </div>
    </div>
  );
}
