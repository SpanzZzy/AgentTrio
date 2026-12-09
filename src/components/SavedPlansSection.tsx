"use client";

import { useState } from "react";
import { Calendar, FolderOpen, Trash2, Users } from "lucide-react";
import { CURRENCIES, PlanResponse } from "@/lib/types";

interface SavedPlansSectionProps {
  savedPlans: PlanResponse[];
  activePlanId?: string;
  onLoadPlan: (plan: PlanResponse) => void;
  onDeletePlan: (planId: string) => void;
}

export function SavedPlansSection({
  savedPlans,
  activePlanId,
  onLoadPlan,
  onDeletePlan,
}: SavedPlansSectionProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <section
      id="saved-plans"
      className="no-print border-t border-[var(--line)] bg-[var(--ground)] py-20 lg:py-[120px]"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-label text-sm uppercase text-[var(--muted)]">Saved Workspace</p>
            <h2 className="font-display mt-3 text-2xl font-semibold text-[var(--ink)] sm:text-4xl">
              Your saved event plans
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)]">
            Stored locally in your browser so checklist progress persists across refreshes.
          </p>
        </div>

        {savedPlans.length === 0 ? (
          <div className="mt-10 rounded-[20px] border border-dashed border-[var(--line-strong)] bg-[var(--surface)]/60 p-10 text-center">
            <FolderOpen className="mx-auto h-7 w-7 text-[var(--muted)]" />
            <p className="mt-3 text-base font-medium text-[var(--ink)]">No saved plans yet</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Generate an event plan above and click &ldquo;Save Plan&rdquo; to keep it here for quick access.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedPlans.map((item) => {
              const sym = CURRENCIES[item.input.currency].symbol;
              const title =
                item.input.eventName ||
                (item.input.eventType === "Other / Custom" && item.input.customEventType
                  ? item.input.customEventType
                  : item.input.eventType);
              const doneCount = item.plan.checklist.filter((c) => c.completed).length;
              const isSelected = item.id === activePlanId;
              const isConfirming = confirmDeleteId === item.id;

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-[20px] border p-6 transition-colors ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--surface)]"
                      : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-strong)]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full border border-[var(--line)] bg-[var(--ground)] px-3 py-0.5 font-mono text-xs text-[var(--ink)]">
                        {item.input.eventType}
                      </span>
                      <span className="rounded-full border border-[var(--line)] bg-[var(--ground)] px-2.5 py-0.5 font-mono text-xs text-[var(--accent)]">
                        {item.mode === "byok"
                          ? "BYOK"
                          : item.mode === "ai"
                          ? "NVIDIA AI"
                          : "Demo"}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold text-[var(--ink)]">{title}</h3>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-[var(--accent)]" />
                        {item.input.eventDate}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-[var(--accent)]" />
                        {item.input.guestCount} guests
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-[var(--ink)]">
                      Budget: {sym}
                      {item.input.totalBudget.toLocaleString()} &middot; Checklist: {doneCount}/
                      {item.plan.checklist.length}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-4">
                    <button
                      type="button"
                      onClick={() => onLoadPlan(item)}
                      className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm font-medium text-[var(--on-accent)] transition-opacity hover:opacity-90"
                    >
                      {isSelected ? "Loaded" : "Open Plan"}
                    </button>

                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete saved plan ${title}`}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--accent)]"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePlan(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-full border border-[var(--accent)] px-3 py-1 text-xs font-medium text-[var(--accent)]"
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
