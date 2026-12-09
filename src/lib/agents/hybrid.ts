import { DevilsAdvocateReport, EventInput, ScheduleItem, WorkhorsePlan } from "../types";
import { auditBudget, auditSchedule, normalizeBudget, timeToMinutes } from "./validators";

function minutesToHHMM(totalMins: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMins));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Ensures chronological, non-overlapping schedule items with matching durations.
 * Applied after Workhorse revision rounds so minor LLM arithmetic slips are repaired cleanly.
 */
export function repairSequentialSchedule(schedule: ScheduleItem[]): ScheduleItem[] {
  const sorted = [...schedule].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );

  const repaired: ScheduleItem[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    const prevEnd = i > 0 ? timeToMinutes(repaired[i - 1].endTime) : 0;
    const rawStart = timeToMinutes(item.startTime);
    const startMins = i > 0 && rawStart < prevEnd ? prevEnd : rawStart;
    const rawEnd = timeToMinutes(item.endTime);
    const duration =
      item.durationMinutes > 0
        ? item.durationMinutes
        : rawEnd > rawStart
        ? rawEnd - rawStart
        : 30;
    const endMins = Math.min(23 * 60 + 59, startMins + duration);

    repaired.push({
      ...item,
      startTime: minutesToHHMM(startMins),
      endTime: minutesToHHMM(endMins),
      durationMinutes: Math.max(1, endMins - startMins),
    });
  }
  return repaired;
}

export function enforceBudgetMath(plan: WorkhorsePlan, input: EventInput): WorkhorsePlan {
  const normalized = normalizeBudget(plan.budget.categories, input.totalBudget);
  return {
    ...plan,
    budget: {
      ...plan.budget,
      ...normalized,
    },
  };
}

export function augmentWithDeterministicAudits(
  input: EventInput,
  plan: WorkhorsePlan,
  review: DevilsAdvocateReport,
  round: number
): DevilsAdvocateReport {
  const schAudit = auditSchedule(plan.schedule);
  const budAudit = auditBudget(
    plan.budget.categories,
    input.totalBudget,
    input.guestCount,
    input.eventType,
    input.currency
  );

  const extraFindings = [...review.findings];
  const extraInstructions = [...review.revisionInstructions];

  if (!schAudit.consistent) {
    for (const issue of schAudit.issues) {
      if (!extraFindings.some((f) => f.risk.includes(issue.slice(0, 24)))) {
        extraFindings.push({
          id: `det-sch-${extraFindings.length + 1}`,
          area: "Schedule",
          severity: "High",
          risk: issue,
          whyItMatters: "Overlapping or mis-timed blocks create operational bottlenecks.",
          suggestedFix: "Adjust start/end times so every block is strictly sequential.",
          resolved: false,
        });
        extraInstructions.push(issue);
      }
    }
  }

  if (!budAudit.compliant && !extraFindings.some((f) => f.area === "Budget" && !f.resolved)) {
    extraFindings.push({
      id: `det-bud-${extraFindings.length + 1}`,
      area: "Budget",
      severity: "High",
      risk: "Allocated budget exceeded total budget ceiling.",
      whyItMatters: "Plan must remain strictly within the user's stated budget.",
      suggestedFix: "Scale category allocations down to fit within total budget.",
      resolved: false,
    });
    extraInstructions.push("Reduce category allocations so totalAllocated <= totalBudget.");
  }

  const needsRevision =
    round === 1 &&
    (review.approvalStatus === "Needs revision" || !schAudit.consistent || !budAudit.compliant);

  return {
    ...review,
    revisionRound: round,
    approvalStatus: needsRevision ? "Needs revision" : "Approved",
    checks: {
      ...review.checks,
      scheduleConsistent: schAudit.consistent,
      budgetCompliant: budAudit.compliant,
      checklistComplete: plan.checklist.length >= 6,
      assumptionsRealistic: review.checks.assumptionsRealistic && !budAudit.insufficientBudget,
    },
    findings: extraFindings,
    revisionInstructions: extraInstructions,
  };
}
