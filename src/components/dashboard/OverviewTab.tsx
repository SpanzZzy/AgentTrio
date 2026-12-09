import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { PlanResponse } from "@/lib/types";

interface OverviewTabProps {
  planData: PlanResponse;
  currencySymbol: string;
  completedChecklist: number;
  checklistPct: number;
}

export function OverviewTab({
  planData,
  currencySymbol,
  completedChecklist,
  checklistPct,
}: OverviewTabProps) {
  const { input, mastermind, plan, review } = planData;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
          <p className="font-mono text-xs uppercase text-[var(--muted)]">Total Budget Cap</p>
          <p className="mt-2 font-display text-2xl font-semibold text-[var(--ink)]">
            {currencySymbol}
            {input.totalBudget.toLocaleString()}
          </p>
        </div>
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
          <p className="font-mono text-xs uppercase text-[var(--muted)]">Allocated / Est.</p>
          <p className="mt-2 font-display text-2xl font-semibold text-[var(--accent)]">
            {currencySymbol}
            {plan.budget.totalAllocated.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Est. spend: {currencySymbol}
            {plan.budget.totalEstimated.toLocaleString()}
          </p>
        </div>
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
          <p className="font-mono text-xs uppercase text-[var(--muted)]">Remaining Reserve</p>
          <p className="mt-2 font-display text-2xl font-semibold text-[var(--ink)]">
            {currencySymbol}
            {plan.budget.remainingBudget.toLocaleString()}
          </p>
        </div>
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
          <p className="font-mono text-xs uppercase text-[var(--muted)]">Checklist</p>
          <p className="mt-2 font-display text-2xl font-semibold text-[var(--ink)]">
            {checklistPct}%
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {completedChecklist} of {plan.checklist.length} done
          </p>
        </div>
      </div>

      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-6">
        <h3 className="font-mono text-xs uppercase text-[var(--accent)]">Executive Summary</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink)] sm:text-base">
          {plan.overviewSummary}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-6">
          <h3 className="font-mono text-xs uppercase text-[var(--accent)]">
            Mastermind Strategy &amp; Assumptions
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
            {mastermind.strategySummary}
          </p>
          <ul className="mt-4 space-y-2.5">
            {mastermind.assumptions.map((a, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--ink)]">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-6">
          <h3 className="font-mono text-xs uppercase text-[var(--accent)]">
            Devil&rsquo;s Advocate Validation
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">{review.summary}</p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              { label: "Schedule Consistent", ok: review.checks.scheduleConsistent },
              { label: "Budget Compliant", ok: review.checks.budgetCompliant },
              { label: "Checklist Complete", ok: review.checks.checklistComplete },
              { label: "Assumptions Realistic", ok: review.checks.assumptionsRealistic },
            ].map((chk) => (
              <div
                key={chk.label}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                  chk.ok
                    ? "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                    : "border-[var(--accent)] bg-[var(--surface)] text-[var(--accent)]"
                }`}
              >
                {chk.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                )}
                <span>{chk.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
