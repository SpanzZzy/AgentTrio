"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ListChecks,
  Printer,
  RefreshCw,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { CURRENCIES, PlanResponse } from "@/lib/types";
import { BudgetDonutChart } from "./BudgetDonutChart";

type TabId = "overview" | "schedule" | "budget" | "checklist" | "risk";

interface EventPlanDashboardProps {
  planData: PlanResponse;
  isSaved: boolean;
  isRegenerating: boolean;
  onToggleChecklist: (itemId: string) => void;
  onToggleBudgetStatus: (categoryId: string) => void;
  onUpdateTitle: (newTitle: string) => void;
  onSavePlan: () => void;
  onRegenerate: () => void;
}

export function EventPlanDashboard({
  planData,
  isSaved,
  isRegenerating,
  onToggleChecklist,
  onToggleBudgetStatus,
  onUpdateTitle,
  onSavePlan,
  onRegenerate,
}: EventPlanDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");

  const { input, mastermind, plan, review } = planData;
  const sym = CURRENCIES[input.currency].symbol;
  const displayTitle =
    input.eventName ||
    (input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType);

  const completedChecklist = plan.checklist.filter((c) => c.completed).length;
  const checklistPct =
    plan.checklist.length > 0
      ? Math.round((completedChecklist / plan.checklist.length) * 100)
      : 0;

  const modeBadgeLabel =
    planData.mode === "byok"
      ? `USING YOUR NVIDIA KEY · ${planData.modelName || "nvidia"}`
      : planData.mode === "ai"
        ? `App NVIDIA AI · ${planData.modelName || "nemotron-3.5-lightning-30b-a3b"}`
        : "Demo Mode";

  const handleExportMarkdown = () => {
    const lines: string[] = [
      `# ${displayTitle}`,
      `- **Type:** ${input.eventType}`,
      `- **Date:** ${input.eventDate}`,
      `- **Guests:** ${input.guestCount}`,
      `- **Budget:** ${sym}${input.totalBudget.toLocaleString()} (${input.currency})`,
      `- **Validation:** ${review.approvalStatus} (${modeBadgeLabel})`,
      "",
      `## Overview`,
      plan.overviewSummary,
      "",
      `## Schedule`,
      ...plan.schedule.map(
        (s) =>
          `- **${s.startTime}–${s.endTime}** (${s.durationMinutes}m) — **${s.activityName}** [${s.responsibleTeam}]: ${s.description}`
      ),
      "",
      `## Budget Breakdown`,
      ...plan.budget.categories.map(
        (c) =>
          `- **${c.category}:** ${sym}${c.allocatedAmount.toLocaleString()} (${c.percentage}%) — Est: ${sym}${c.estimatedCost.toLocaleString()} (${c.status})`
      ),
      `- **Total Allocated:** ${sym}${plan.budget.totalAllocated.toLocaleString()}`,
      `- **Remaining Balance:** ${sym}${plan.budget.remainingBudget.toLocaleString()}`,
      "",
      `## Preparation Checklist (${completedChecklist}/${plan.checklist.length})`,
      ...plan.checklist.map(
        (c) =>
          `- [${c.completed ? "x" : " "}] **${c.title}** (${c.phase} · ${c.priority} · ${c.suggestedDeadline}) — ${c.description}`
      ),
      "",
      `## Risk Review (Devil's Advocate)`,
      ...review.findings.map(
        (f) =>
          `- **[${f.severity}] ${f.risk}** (${f.resolved ? "Resolved" : "Open"}): ${f.suggestedFix}`
      ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${displayTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-plan.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "overview", label: "Overview" },
    { id: "schedule", label: `Schedule (${plan.schedule.length})` },
    { id: "budget", label: "Budget" },
    { id: "checklist", label: `Checklist (${completedChecklist}/${plan.checklist.length})` },
    { id: "risk", label: `Review (${review.findings.length})` },
  ];

  const checklistGroups: Array<"Before the event" | "During the event" | "After the event"> = [
    "Before the event",
    "During the event",
    "After the event",
  ];

  return (
    <section aria-label="Generated event plan" className="space-y-4">
      <p className="no-print font-mono-label text-sm uppercase text-[var(--muted)]">
        005 / Your plan
      </p>

      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)]">
        {/* Dashboard Header & Actions */}
        <div className="border-b border-[var(--line)] p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[var(--line)] bg-[var(--ground)] px-3 py-1 font-mono text-xs text-[var(--ink)]">
                  {input.eventType}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--ground)] px-3 py-1 font-mono text-xs text-[var(--accent)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {review.approvalStatus}
                </span>
                <span className="rounded-full border border-[var(--line)] bg-[var(--ground)] px-3 py-1 font-mono text-xs text-[var(--muted)]">
                  {modeBadgeLabel}
                </span>
              </div>

              {editingTitle ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draftTitle.trim()) onUpdateTitle(draftTitle.trim());
                    setEditingTitle(false);
                  }}
                  className="mt-3 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    autoFocus
                    className="rounded-xl border border-[var(--accent)] bg-[var(--ground)] px-3.5 py-1.5 text-xl font-semibold text-[var(--ink)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm font-medium text-[var(--on-accent)]"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <div className="mt-3 flex items-center gap-2.5">
                  <h2 className="font-display text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                    {displayTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftTitle(displayTitle);
                      setEditingTitle(true);
                    }}
                    aria-label="Edit event title"
                    className="no-print rounded-full p-1.5 text-[var(--muted)] hover:bg-[var(--ground)] hover:text-[var(--accent)]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[var(--accent)]" />
                  {input.eventDate}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[var(--accent)]" />
                  {input.guestCount} guests
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-[var(--accent)]" />
                  Cap: {sym}
                  {input.totalBudget.toLocaleString()}
                </span>
                {input.location && <span>Venue: {input.location}</span>}
              </div>
            </div>

            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onSavePlan}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-opacity ${isSaved
                    ? "border border-[var(--accent)] bg-[var(--ground)] text-[var(--accent)]"
                    : "bg-[var(--accent)] text-[var(--on-accent)] hover:opacity-90"
                  }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    Save Plan
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isRegenerating}
                onClick={onRegenerate}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--ground)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${isRegenerating ? "animate-spin" : ""}`} />
                Regenerate
              </button>

              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--ground)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <Download className="h-4 w-4" />
                Export
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--ground)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Event plan sections"
            className="no-print mt-6 flex gap-2 overflow-x-auto border-t border-[var(--line)] pt-5"
          >
            {tabs.map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => {
                    let nextIdx = idx;
                    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
                    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
                    else if (e.key === "Home") nextIdx = 0;
                    else if (e.key === "End") nextIdx = tabs.length - 1;
                    else return;
                    e.preventDefault();
                    const nextTab = tabs[nextIdx];
                    setActiveTab(nextTab.id);
                    document.getElementById(`tab-${nextTab.id}`)?.focus();
                  }}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${active
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--line)] bg-[var(--ground)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          tabIndex={0}
          className="p-6 sm:p-8 focus:outline-none"
        >
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
                  <p className="font-mono text-xs uppercase text-[var(--muted)]">Total Budget Cap</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-[var(--ink)]">
                    {sym}
                    {input.totalBudget.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
                  <p className="font-mono text-xs uppercase text-[var(--muted)]">
                    Allocated / Est.
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold text-[var(--accent)]">
                    {sym}
                    {plan.budget.totalAllocated.toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Est. spend: {sym}
                    {plan.budget.totalEstimated.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
                  <p className="font-mono text-xs uppercase text-[var(--muted)]">
                    Remaining Reserve
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold text-[var(--ink)]">
                    {sym}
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
                <h3 className="font-mono text-xs uppercase text-[var(--accent)]">
                  Executive Summary
                </h3>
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
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                    {review.summary}
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {[
                      { label: "Schedule Consistent", ok: review.checks.scheduleConsistent },
                      { label: "Budget Compliant", ok: review.checks.budgetCompliant },
                      { label: "Checklist Complete", ok: review.checks.checklistComplete },
                      { label: "Assumptions Realistic", ok: review.checks.assumptionsRealistic },
                    ].map((chk) => (
                      <div
                        key={chk.label}
                        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${chk.ok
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
          )}

          {/* SCHEDULE */}
          {activeTab === "schedule" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                  Chronological Event Timeline
                </h3>
                <span className="font-mono text-xs text-[var(--muted)]">
                  Zero overlaps &middot; Setup &amp; Wrap-up included
                </span>
              </div>

              <ol className="relative space-y-4 border-l border-[var(--line-strong)] pl-5">
                {plan.schedule.map((item) => (
                  <li
                    key={item.id}
                    className="print-break-inside-avoid relative rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] top-6 h-2.5 w-2.5 rounded-full bg-[var(--accent)]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-0.5 font-mono text-xs font-medium text-[var(--on-accent)]">
                          <Clock className="h-3.5 w-3.5" />
                          {item.startTime} – {item.endTime}
                        </span>
                        <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-xs text-[var(--muted)]">
                          {item.durationMinutes} min
                        </span>
                        <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-xs text-[var(--ink)]">
                          {item.phase}
                        </span>
                      </div>

                      <span className="text-sm font-medium text-[var(--accent)]">
                        {item.responsibleTeam}
                      </span>
                    </div>

                    <h4 className="mt-3 text-base font-semibold text-[var(--ink)]">
                      {item.activityName}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                      {item.description}
                    </p>

                    {item.requirements.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.requirements.map((req, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--ink)]"
                          >
                            {req}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* BUDGET */}
          {activeTab === "budget" && (
            <div className="space-y-6">
              {plan.budget.constraintNote && (
                <div className="flex items-start gap-3 rounded-[20px] border border-[var(--accent)] bg-[var(--ground)] p-5 text-sm text-[var(--ink)]">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                  <div>
                    <p className="font-semibold text-[var(--accent)]">Budget Constraint Detected</p>
                    <p className="mt-1 leading-relaxed text-[var(--muted)]">
                      {plan.budget.constraintNote}
                    </p>
                  </div>
                </div>
              )}

              <BudgetDonutChart
                categories={plan.budget.categories}
                totalBudget={input.totalBudget}
                totalAllocated={plan.budget.totalAllocated}
                currencySymbol={sym}
              />

              <div className="space-y-3">
                {plan.budget.categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="print-break-inside-avoid rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h4 className="text-base font-semibold text-[var(--ink)]">
                            {cat.category}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onToggleBudgetStatus(cat.id)}
                            title="Click to toggle Estimated / Confirmed"
                            className={`rounded-full px-3 py-0.5 font-mono text-xs transition-colors ${cat.status === "Confirmed"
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
                            {sym}
                            {cat.allocatedAmount.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-xs text-[var(--muted)]">Est. Cost</p>
                          <p className="text-base font-medium text-[var(--accent)]">
                            {sym}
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
                    {sym}
                    {plan.budget.totalAllocated.toLocaleString()}
                  </strong>{" "}
                  / {sym}
                  {input.totalBudget.toLocaleString()}
                </span>
                <span>
                  Remaining Reserve:{" "}
                  <strong className="text-[var(--ink)]">
                    {sym}
                    {plan.budget.remainingBudget.toLocaleString()}
                  </strong>
                </span>
              </div>
            </div>
          )}

          {/* CHECKLIST */}
          {activeTab === "checklist" && (
            <div className="space-y-6">
              <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
                <div className="flex items-center justify-between text-sm font-medium text-[var(--ink)]">
                  <span className="inline-flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-[var(--accent)]" />
                    Preparation Progress
                  </span>
                  <span className="font-mono text-sm text-[var(--accent)]">
                    {completedChecklist} / {plan.checklist.length} ({checklistPct}%)
                  </span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${checklistPct}%` }}
                  />
                </div>
              </div>

              {checklistGroups.map((group) => {
                const items = plan.checklist.filter((c) => c.phase === group);
                if (items.length === 0) return null;
                return (
                  <div key={group} className="space-y-3">
                    <h3 className="font-mono text-xs uppercase text-[var(--accent)]">{group}</h3>
                    <div className="space-y-2.5">
                      {items.map((item) => (
                        <label
                          key={item.id}
                          className={`flex cursor-pointer items-start gap-3.5 rounded-[20px] border p-4 transition-colors ${item.completed
                              ? "border-[var(--accent)]/40 bg-[var(--ground)]/60"
                              : "border-[var(--line)] bg-[var(--ground)] hover:border-[var(--accent)]/60"
                            }`}
                        >
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => onToggleChecklist(item.id)}
                            className="mt-1 h-4 w-4 shrink-0 rounded-sm border-[var(--line-strong)] accent-[var(--accent)]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`text-sm font-medium ${item.completed
                                    ? "line-through text-[var(--muted)]"
                                    : "text-[var(--ink)]"
                                  }`}
                              >
                                {item.title}
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs ${item.priority === "High"
                                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                                      : "border border-[var(--line)] text-[var(--muted)]"
                                    }`}
                                >
                                  {item.priority}
                                </span>
                                <span className="font-mono text-xs text-[var(--muted)]">
                                  {item.suggestedDeadline}
                                </span>
                              </div>
                            </div>
                            <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>
                            <p className="mt-1 font-mono text-xs text-[var(--accent)]">
                              Assigned: {item.assignedTo}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* REVIEW */}
          {activeTab === "risk" && (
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
                          className={`rounded-full px-3 py-0.5 font-mono text-xs ${finding.severity === "High"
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
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono text-xs ${finding.resolved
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

                    <h4 className="mt-3 text-base font-semibold text-[var(--ink)]">
                      {finding.risk}
                    </h4>
                    <p className="mt-1.5 text-sm text-[var(--muted)]">
                      <strong className="text-[var(--ink)]">Why it matters:</strong>{" "}
                      {finding.whyItMatters}
                    </p>
                    <p className="mt-1 text-sm text-[var(--accent)]">
                      <strong>Mitigation / Fix:</strong> {finding.suggestedFix}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
