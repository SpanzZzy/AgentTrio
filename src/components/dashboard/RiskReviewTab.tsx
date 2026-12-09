import { AlertTriangle, Check } from "lucide-react";
import { DevilsAdvocateReport } from "@/lib/types";

export function RiskReviewTab({ review }: { review: DevilsAdvocateReport }) {
  return (
    <div className="space-y-5">
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
        <p className="font-mono text-xs uppercase text-[var(--accent)]">
          Devil&rsquo;s Advocate Audit Summary (Round {review.revisionRound})
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">{review.summary}</p>
      </div>

      <div className="space-y-3">
        {review.findings.map((finding) => (
          <div
            key={finding.id}
            className="print-break-inside-avoid rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-0.5 font-mono text-xs ${
                    finding.severity === "High"
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--line)] text-[var(--ink)]"
                  }`}
                >
                  {finding.severity} Severity
                </span>
                <span className="rounded-full border border-[var(--line)] px-3 py-0.5 font-mono text-xs text-[var(--muted)]">
                  {finding.area}
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono text-xs ${
                  finding.resolved
                    ? "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                    : "border border-[var(--accent)] bg-[var(--surface)] text-[var(--accent)]"
                }`}
              >
                {finding.resolved ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Resolved
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Warning / Action Needed
                  </>
                )}
              </span>
            </div>

            <h4 className="mt-3 text-base font-semibold text-[var(--ink)]">{finding.risk}</h4>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              <strong className="text-[var(--ink)]">Why it matters:</strong> {finding.whyItMatters}
            </p>
            <p className="mt-1 text-sm text-[var(--accent)]">
              <strong>Mitigation / Fix:</strong> {finding.suggestedFix}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
