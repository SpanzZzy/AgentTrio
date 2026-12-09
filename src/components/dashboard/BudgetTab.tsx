import { AlertTriangle } from "lucide-react";
import { WorkhorsePlan } from "@/lib/types";
import { BudgetDonutChart } from "../BudgetDonutChart";

interface BudgetTabProps {
  budget: WorkhorsePlan["budget"];
  totalBudget: number;
  currencySymbol: string;
  onToggleBudgetStatus: (categoryId: string) => void;
}

export function BudgetTab({
  budget,
  totalBudget,
  currencySymbol,
  onToggleBudgetStatus,
}: BudgetTabProps) {
  return (
    <div className="space-y-6">
      {budget.constraintNote && (
        <div className="flex items-start gap-3 rounded-[20px] border border-[var(--accent)] bg-[var(--ground)] p-5 text-sm text-[var(--ink)]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
          <div>
            <p className="font-semibold text-[var(--accent)]">Budget Constraint Detected</p>
            <p className="mt-1 leading-relaxed text-[var(--muted)]">{budget.constraintNote}</p>
          </div>
        </div>
      )}

      <BudgetDonutChart
        categories={budget.categories}
        totalBudget={totalBudget}
        totalAllocated={budget.totalAllocated}
        currencySymbol={currencySymbol}
      />

      <div className="space-y-3">
        {budget.categories.map((cat) => (
          <div
            key={cat.id}
            className="print-break-inside-avoid rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="text-base font-semibold text-[var(--ink)]">{cat.category}</h4>
                  <button
                    type="button"
                    onClick={() => onToggleBudgetStatus(cat.id)}
                    title="Click to toggle Estimated / Confirmed"
                    className={`rounded-full px-3 py-0.5 font-mono text-xs transition-colors ${
                      cat.status === "Confirmed"
                        ? "bg-[var(--accent)] text-[var(--on-accent)]"
                        : "border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {cat.status}
                  </button>
                </div>
                <p className="mt-1 text-sm text-[var(--muted)]">{cat.notes}</p>
              </div>

              <div className="flex items-baseline gap-6 sm:text-right">
                <div>
                  <p className="font-mono text-xs text-[var(--muted)]">
                    Allocated ({cat.percentage}%)
                  </p>
                  <p className="text-base font-semibold text-[var(--ink)]">
                    {currencySymbol}
                    {cat.allocatedAmount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs text-[var(--muted)]">Est. Cost</p>
                  <p className="text-base font-medium text-[var(--accent)]">
                    {currencySymbol}
                    {cat.estimatedCost.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(2, cat.percentage))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--accent)]/50 bg-[var(--ground)] p-5 text-sm text-[var(--ink)]">
        <span>
          Total Allocated:{" "}
          <strong className="text-[var(--accent)]">
            {currencySymbol}
            {budget.totalAllocated.toLocaleString()}
          </strong>{" "}
          / {currencySymbol}
          {totalBudget.toLocaleString()}
        </span>
        <span>
          Remaining Reserve:{" "}
          <strong className="text-[var(--ink)]">
            {currencySymbol}
            {budget.remainingBudget.toLocaleString()}
          </strong>
        </span>
      </div>
    </div>
  );
}
