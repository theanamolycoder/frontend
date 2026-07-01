import { Pin, Star, GitBranch, Clock, ShieldAlert, MoreHorizontal } from "lucide-react";
import { useReferenceData } from "@/api/reference";
import { RiskPill, StatusDot, EvidenceHealthChip, ConfidenceBar, PolarityChip, DetectorTag } from "./primitives";
import { relTime, fmtDateTime } from "@/lib/format";

export default function CaseHeader({ inv }) {
  const ref = useReferenceData();
  const student = ref.studentsById[inv.studentId];
  const assignment = ref.assignmentsById[inv.assignmentId];
  const question = ref.questionsById[inv.questionId];
  const owner = ref.teachersById[inv.ownerId];

  return (
    <div className="border-b border-border bg-background" data-testid="case-header">
      <div className="px-6 pt-4 pb-3">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 border border-border bg-secondary flex items-center justify-center font-mono text-[13px] flex-none">
            {student?.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1 font-mono text-[11px] text-muted-foreground tracking-wide">
              <span>{inv.id}</span>
              <span>·</span>
              <span>{assignment?.code}</span>
              {question && <><span>·</span><span>{question.number}</span></>}
              <span>·</span>
              <span>{inv.submissionId}</span>
            </div>
            <h1 className="text-[22px] leading-tight font-medium tracking-tight mb-1">
              {student?.name}
              <span className="text-muted-foreground"> · {question?.title || assignment?.name}</span>
            </h1>
            <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <StatusDot status={inv.status} />
              <span>·</span>
              <RiskPill risk={inv.risk} />
              <span>·</span>
              <EvidenceHealthChip health={inv.evidenceHealth} />
              <span>·</span>
              <span className="font-mono">opened {relTime(inv.opened)}</span>
              <span>·</span>
              <span className="font-mono">submitted {fmtDateTime(inv.submittedAt)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-none">
            <button className="border border-border h-8 px-2.5 hover:bg-secondary text-[12px] flex items-center gap-1.5" data-testid="header-pin">
              <Pin className={"w-3.5 h-3.5 " + (inv.pinned ? "text-amber-500" : "")} />
              {inv.pinned ? "Pinned" : "Pin"}
            </button>
            <button className="border border-border h-8 px-2.5 hover:bg-secondary text-[12px] flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5" /> Follow
            </button>
            <button className="border border-border h-8 px-2.5 hover:bg-secondary text-[12px] flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" /> Split view
            </button>
            <button className="border border-border h-8 w-8 hover:bg-secondary flex items-center justify-center">
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Meta strip */}
      <div className="px-6 pb-3 grid grid-cols-6 gap-4 border-t border-border pt-3">
        <MetaCol label="Case confidence" value={
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-mono tabular">{Math.round(inv.caseConfidence * 100)}%</span>
            <ConfidenceBar value={inv.caseConfidence} accent={inv.caseConfidence > 0.75 ? "danger" : inv.caseConfidence > 0.5 ? "warning" : "success"} className="w-16" />
          </div>
        } />
        <MetaCol label="Evidence" value={
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-mono tabular">{inv.evidenceCount}</span>
            <span className="text-[11px] font-mono text-red-500">{inv.incriminatingCount} incr</span>
            <span className="text-[11px] font-mono text-emerald-500">{inv.exoneratingCount} counter</span>
          </div>
        } />
        <MetaCol label="Behavior score" value={
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-mono tabular">{inv.behaviorScore}</span>
            <ConfidenceBar value={inv.behaviorScore / 100} accent="success" className="w-16" />
          </div>
        } />
        <MetaCol label="Similarity" value={<span className="text-[15px] font-mono tabular">{Math.round(inv.similarityScore * 100)}%</span>} />
        <MetaCol label="Detectors" value={
          <div className="flex items-center gap-1">
            {inv.contributingDetectors.map((d) => <DetectorTag key={d} code={d} className="!py-0 !px-1 !text-[9.5px]" />)}
          </div>
        } />
        <MetaCol label="Owner" value={
          <div className="flex items-center gap-1.5 text-[13px]">
            <span className="w-4 h-4 border border-border bg-secondary flex items-center justify-center text-[9px] font-mono">{owner?.initials}</span>
            <span className="truncate">{owner?.name}</span>
          </div>
        } />
      </div>
    </div>
  );
}

function MetaCol({ label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-1">{label}</div>
      <div>{value}</div>
    </div>
  );
}
