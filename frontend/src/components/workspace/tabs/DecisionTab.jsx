import { useRef, useState } from "react";
import { useRecordDecision, useAttachments, useUploadAttachment, useDeleteAttachment } from "@/api/hooks";
import { useReferenceData } from "@/api/reference";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, TriangleAlert, Undo2, ShieldCheck, Paperclip, Save, Users2, X, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fmtDateTime } from "@/lib/format";

const VERDICTS = [
  { v: "approve", label: "Approve · no concern", tone: "emerald", icon: CheckCircle2, desc: "Mark case as reviewed. No academic-integrity action required." },
  { v: "dismiss", label: "Dismiss · benign", tone: "muted", icon: Undo2, desc: "Evidence does not support further action. Case archived with justification." },
  { v: "escalate", label: "Escalate · review panel", tone: "amber", icon: TriangleAlert, desc: "Forward to institutional academic-integrity panel for consideration." },
  { v: "override", label: "Override · violation", tone: "red", icon: XCircle, desc: "Record confirmed violation with signed justification. Reversible." },
];

function fmtSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function DecisionTab({ inv }) {
  const ref = useReferenceData();
  const student = ref.studentsById[inv.studentId];
  const [verdict, setVerdict] = useState(inv.decision?.verdict || "");
  const [reason, setReason] = useState(inv.decision?.reason || "");
  const [notes, setNotes] = useState(inv.decision?.notes || "");
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef();

  const record = useRecordDecision(inv.id);
  const attachmentsQ = useAttachments(inv.id);
  const upload = useUploadAttachment(inv.id);
  const del = useDeleteAttachment(inv.id);

  const decided = !!inv.decision;
  const attachments = attachmentsQ.data || [];

  const submit = async () => {
    if (!verdict) { toast.error("Choose a verdict first."); return; }
    if (reason.trim().length < 10) { toast.error("Reason must be at least 10 characters."); return; }
    try {
      await record.mutateAsync({ verdict, reason, notes, teacherId: "t_1" });
      toast.success(`Decision recorded · ${verdict}`, {
        description: `Case ${inv.id} signed and locked to audit trail.`,
      });
    } catch (e) {
      toast.error("Failed to record decision. Try again.");
    }
  };

  const handleFiles = async (files) => {
    for (const file of files) {
      try {
        await upload.mutateAsync(file);
      } catch {
        toast.error(`Failed to attach ${file.name}`);
        return;
      }
    }
    toast.success(`Attached ${files.length} file${files.length === 1 ? "" : "s"}`);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) handleFiles(files);
  };

  return (
    <div className="p-6 h-full overflow-y-auto thin-scroll" data-testid="tab-decision">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Decision workspace</div>
          <h2 className="text-lg font-medium mt-0.5">Reach a verdict — with reasoning that another teacher could audit.</h2>
        </div>
        {decided && (
          <span className="border border-emerald-500/40 text-emerald-500 bg-emerald-500/5 px-2 py-1 text-[11px] font-mono uppercase tracking-widest">
            Decided · signed
          </span>
        )}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left */}
        <div className="col-span-8 space-y-6">
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Verdict</div>
            <div className="grid grid-cols-2 gap-2">
              {VERDICTS.map((b) => {
                const Icon = b.icon;
                const selected = verdict === b.v;
                const toneClass =
                  b.tone === "emerald" ? "border-emerald-500/40 text-emerald-500 bg-emerald-500/[0.05]" :
                  b.tone === "amber" ? "border-amber-500/40 text-amber-500 bg-amber-500/[0.05]" :
                  b.tone === "red" ? "border-red-500/40 text-red-500 bg-red-500/[0.05]" :
                  "border-border text-foreground";
                return (
                  <button
                    key={b.v}
                    onClick={() => setVerdict(b.v)}
                    data-testid={`decision-verdict-${b.v}`}
                    className={cn(
                      "border p-4 text-left transition-colors",
                      selected ? cn(toneClass, "ring-1 ring-offset-0", b.tone === "emerald" ? "ring-emerald-500/60" : b.tone === "amber" ? "ring-amber-500/60" : b.tone === "red" ? "ring-red-500/60" : "ring-foreground") : "border-border hover:bg-secondary/40",
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="w-3.5 h-3.5" />
                      <div className="text-[13.5px] font-medium">{b.label}</div>
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">{b.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Reason <span className="text-red-500">*</span>
            </div>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Write a concise justification that another teacher could evaluate independently. Cite specific evidence IDs where possible (e.g., ev_142_01)."
              rows={4}
              className="w-full bg-background border border-border p-3 text-[13px] leading-relaxed focus:outline-none focus:border-blue-500 placeholder:text-muted-foreground"
              data-testid="decision-reason"
            />
            <div className="mt-1 flex items-center justify-between text-[10.5px] font-mono text-muted-foreground">
              <span>Minimum 10 characters. Visible on the audit trail.</span>
              <span>{reason.length} chars</span>
            </div>
          </div>

          <div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Notes (private)</div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional. Private notes — not shared with the student or panels."
              rows={3}
              className="w-full bg-background border border-border p-3 text-[13px] leading-relaxed focus:outline-none focus:border-blue-500 placeholder:text-muted-foreground"
              data-testid="decision-notes"
            />
          </div>

          {/* Attachments */}
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2 flex items-center justify-between">
              <span>Attachments</span>
              <span className="font-mono text-muted-foreground">{attachments.length} file{attachments.length === 1 ? "" : "s"}</span>
            </div>
            <input
              ref={fileInput}
              type="file"
              className="hidden"
              multiple
              onChange={(e) => { const files = Array.from(e.target.files || []); if (files.length) handleFiles(files); e.target.value = ""; }}
              data-testid="decision-file-input"
            />
            <div
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              className={cn(
                "border border-dashed p-6 text-center text-[12px] cursor-pointer transition-colors",
                dragOver ? "border-blue-500 bg-blue-500/[0.05] text-foreground" : "border-border text-muted-foreground hover:bg-secondary/40",
              )}
              data-testid="decision-dropzone"
            >
              <Paperclip className="w-4 h-4 mx-auto mb-2" />
              {dragOver ? "Drop to attach" : "Drag files, screenshots, or email transcripts here — or click to attach."}
              <div className="text-[10.5px] mt-1 font-mono">Metadata is recorded (prototype: content not stored)</div>
            </div>
            {attachments.length > 0 && (
              <ul className="mt-3 space-y-1.5" data-testid="attachment-list">
                {attachments.map((a) => (
                  <li key={a.id} className="border border-border bg-card px-3 py-2 flex items-center gap-3 text-[12px]" data-testid={`attachment-${a.id}`}>
                    <FileText className="w-3.5 h-3.5 text-muted-foreground flex-none" />
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{a.name}</div>
                      <div className="text-[10.5px] font-mono text-muted-foreground">{fmtSize(a.size)} · {fmtDateTime(a.uploadedAt)}</div>
                    </div>
                    <button
                      onClick={() => del.mutate(a.id)}
                      className="w-6 h-6 hover:bg-secondary flex items-center justify-center text-muted-foreground hover:text-red-500"
                      title="Remove"
                      data-testid={`attachment-delete-${a.id}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={submit}
              disabled={record.isPending}
              data-testid="decision-submit"
              className="bg-foreground text-background px-6 py-2.5 text-[13px] font-medium hover:opacity-90 flex items-center gap-2 disabled:opacity-60"
            >
              {record.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Record decision (⌘⏎)
            </button>
            <button className="border border-border px-4 py-2.5 text-[13px] hover:bg-secondary flex items-center gap-2">
              <Users2 className="w-3.5 h-3.5" />
              Request second reviewer
            </button>
            <div className="text-[11px] text-muted-foreground ml-auto">
              Decisions are signed, timestamped, and reversible within 14 days.
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="col-span-4 space-y-4">
          <div className="border border-border p-4">
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Case digest</div>
            <ul className="space-y-2 text-[12px]">
              <li className="flex items-center justify-between"><span className="text-muted-foreground">Student</span><span>{student?.name}</span></li>
              <li className="flex items-center justify-between"><span className="text-muted-foreground">Prior investigations</span><span className="font-mono tabular">{student?.priorInvestigations}</span></li>
              <li className="flex items-center justify-between"><span className="text-muted-foreground">Case confidence</span><span className="font-mono tabular">{Math.round(inv.caseConfidence * 100)}%</span></li>
              <li className="flex items-center justify-between"><span className="text-muted-foreground">Evidence</span><span className="font-mono tabular">{inv.evidenceCount}</span></li>
              <li className="flex items-center justify-between"><span className="text-muted-foreground">Counter-evidence</span><span className="font-mono tabular text-emerald-500">{inv.exoneratingCount}</span></li>
              <li className="flex items-center justify-between"><span className="text-muted-foreground">Correlation groups</span><span className="font-mono tabular">{inv.correlationGroupsCount}</span></li>
              <li className="flex items-center justify-between"><span className="text-muted-foreground">Conflicts</span><span className="font-mono tabular">{inv.conflictsCount}</span></li>
            </ul>
          </div>

          <div className="border border-border p-4">
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground mb-2">Audit trail</div>
            <ul className="space-y-2 text-[11.5px]">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 mt-1.5 bg-blue-500 flex-none" />
                <div>
                  <div>Case opened by CIP triage</div>
                  <div className="text-[10.5px] font-mono text-muted-foreground">{new Date(inv.opened).toLocaleString()}</div>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 mt-1.5 bg-blue-500 flex-none" />
                <div>
                  <div>Assigned to Dr. Karen Liu</div>
                  <div className="text-[10.5px] font-mono text-muted-foreground">{new Date(inv.opened).toLocaleString()}</div>
                </div>
              </li>
              {inv.decision && (
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 mt-1.5 bg-emerald-500 flex-none" />
                  <div>
                    <div>Verdict recorded · {inv.decision.verdict}</div>
                    <div className="text-[10.5px] font-mono text-muted-foreground">{new Date(inv.decision.decidedAt).toLocaleString()}</div>
                  </div>
                </li>
              )}
              {!inv.decision && (
                <li className="flex items-start gap-2 opacity-60">
                  <span className="w-1.5 h-1.5 mt-1.5 bg-muted-foreground flex-none" />
                  <div>
                    <div>Preview · your decision will appear here</div>
                  </div>
                </li>
              )}
            </ul>
          </div>

          <div className="border border-border p-4 text-[11.5px] leading-relaxed">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Discipline reminder</span>
            </div>
            The teacher&apos;s decision is the source of truth. Detectors surface evidence — they do not adjudicate. Prefer to escalate or
            request a second reviewer when confidence sits under 60% or when strong counter-evidence is present.
          </div>
        </div>
      </div>
    </div>
  );
}
