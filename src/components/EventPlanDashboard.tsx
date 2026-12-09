"use client";

import { useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  Download,
  Edit3,
  Printer,
  RefreshCw,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { downloadPlanMarkdown } from "@/lib/exportPlan";
import { CURRENCIES, PlanResponse } from "@/lib/types";
import { BudgetTab } from "./dashboard/BudgetTab";
import { ChecklistTab } from "./dashboard/ChecklistTab";
import { OverviewTab } from "./dashboard/OverviewTab";
import { RiskReviewTab } from "./dashboard/RiskReviewTab";
import { ScheduleTab } from "./dashboard/ScheduleTab";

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

  const { input, plan, review } = planData;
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

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "overview", label: "Overview" },
    { id: "schedule", label: `Schedule (${plan.schedule.length})` },
    { id: "budget", label: "Budget" },
    { id: "checklist", label: `Checklist (${completedChecklist}/${plan.checklist.length})` },
    { id: "risk", label: `Review (${review.findings.length})` },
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
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-opacity ${
                  isSaved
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
                onClick={() => downloadPlanMarkdown(planData)}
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
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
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
          {activeTab === "overview" && (
            <OverviewTab
              planData={planData}
              currencySymbol={sym}
              completedChecklist={completedChecklist}
              checklistPct={checklistPct}
            />
          )}
          {activeTab === "schedule" && <ScheduleTab schedule={plan.schedule} />}
          {activeTab === "budget" && (
            <BudgetTab
              budget={plan.budget}
              totalBudget={input.totalBudget}
              currencySymbol={sym}
              onToggleBudgetStatus={onToggleBudgetStatus}
            />
          )}
          {activeTab === "checklist" && (
            <ChecklistTab
              checklist={plan.checklist}
              completedChecklist={completedChecklist}
              checklistPct={checklistPct}
              onToggleChecklist={onToggleChecklist}
            />
          )}
          {activeTab === "risk" && <RiskReviewTab review={review} />}
        </div>
      </div>
    </section>
  );
}
