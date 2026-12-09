import { CURRENCIES, PlanResponse } from "./types";

export function buildPlanMarkdown(planData: PlanResponse): string {
  const { input, plan, review } = planData;
  const sym = CURRENCIES[input.currency].symbol;
  const displayTitle =
    input.eventName ||
    (input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType);
  const completedChecklist = plan.checklist.filter((c) => c.completed).length;
  const modeLabel =
    planData.mode === "byok"
      ? `USING YOUR NVIDIA KEY · ${planData.modelName || "nvidia"}`
      : planData.mode === "ai"
      ? `App NVIDIA AI · ${planData.modelName || "nemotron-3.5-lightning-30b-a3b"}`
      : "Demo Mode";

  return [
    `# ${displayTitle}`,
    `- **Type:** ${input.eventType}`,
    `- **Date:** ${input.eventDate}`,
    `- **Guests:** ${input.guestCount}`,
    `- **Budget:** ${sym}${input.totalBudget.toLocaleString()} (${input.currency})`,
    `- **Validation:** ${review.approvalStatus} (${modeLabel})`,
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
  ].join("\n");
}

export function downloadPlanMarkdown(planData: PlanResponse): void {
  const { input } = planData;
  const displayTitle =
    input.eventName ||
    (input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType);
  const blob = new Blob([buildPlanMarkdown(planData)], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${displayTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-plan.md`;
  a.click();
  URL.revokeObjectURL(url);
}
