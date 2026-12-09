import {
  BudgetCategory,
  ChecklistItem,
  CURRENCIES,
  DevilsAdvocateReport,
  EventInput,
  EventType,
  MastermindOutput,
  RiskFinding,
  ScheduleItem,
  WorkhorsePlan,
} from "../types";
import { auditBudget, auditSchedule, normalizeBudget } from "./validators";
import rawTemplates from "./templates.json";

interface EventTemplate {
  categories: Array<{ name: string; weight: number; notes: string }>;
  schedule: Array<{
    start: string;
    end: string;
    duration: number;
    title: string;
    desc: string;
    team: string;
    reqs: string[];
    phase: "Setup" | "Main Event" | "Wrap-up";
  }>;
  beforeChecklist: Array<{ title: string; desc: string; priority: "High" | "Medium" | "Low"; deadline: string; team: string }>;
  duringChecklist: Array<{ title: string; desc: string; priority: "High" | "Medium" | "Low"; deadline: string; team: string }>;
  afterChecklist: Array<{ title: string; desc: string; priority: "High" | "Medium" | "Low"; deadline: string; team: string }>;
}

const TEMPLATES = rawTemplates as Record<EventType, EventTemplate>;

export function runMastermindDemo(input: EventInput): MastermindOutput {
  const label =
    input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType;
  const sym = CURRENCIES[input.currency].symbol;
  const perGuest = Math.round(input.totalBudget / Math.max(1, input.guestCount));

  const template = TEMPLATES[input.eventType] ?? TEMPLATES["Other / Custom"];
  const budgetAudit = auditBudget(
    template.categories.map((c, idx) => ({
      id: `b-${idx}`,
      category: c.name,
      allocatedAmount: Math.round(input.totalBudget * c.weight),
      estimatedCost: Math.round(input.totalBudget * c.weight * 0.94),
      percentage: Math.round(c.weight * 100),
      status: "Estimated" as const,
      notes: c.notes,
    })),
    input.totalBudget,
    input.guestCount,
    input.eventType,
    input.currency
  );

  const assumptions = [
    `Guest attendance is estimated at ${input.guestCount} people (${sym}${perGuest.toLocaleString()} total budget per guest).`,
    input.location
      ? `Event will take place at ${input.location}; local load-in and power access are assumed available.`
      : `Venue is not yet locked; a standard local space with basic power and seating is assumed.`,
    `All vendor quotes are treated as estimates until confirmed with deposits.`,
  ];

  if (input.notes) {
    assumptions.push(`Custom requirement factored in: "${input.notes.slice(0, 120)}".`);
  }

  return {
    strategySummary: `Coordinate ${
      input.eventName ? `"${input.eventName}" (${label})` : `this ${label}`
    } for ${input.guestCount} guests on ${input.eventDate} within a strict ${sym}${input.totalBudget.toLocaleString()} ceiling, prioritizing non-overlapping logistics, vendor buffers, and a protected contingency reserve.`,
    assumptions,
    tasks: [
      {
        id: "T1",
        title: "Lock venue & capacity layout",
        category: "Venue",
        priority: "High",
        dependencies: [],
        instruction: `Confirm space for ${input.guestCount} guests with clear entry/exit flow and power access.`,
      },
      {
        id: "T2",
        title: "Design conflict-free run-of-show",
        category: "Schedule",
        priority: "High",
        dependencies: ["T1"],
        instruction: `Build chronological ${label} schedule including Setup, Main Event, and Wrap-up blocks.`,
      },
      {
        id: "T3",
        title: "Allocate capped category budgets",
        category: "Budget",
        priority: "High",
        dependencies: ["T1"],
        instruction: `Distribute ${sym}${input.totalBudget.toLocaleString()} across core categories without exceeding the cap.`,
      },
      {
        id: "T4",
        title: "Plan food, hydration & dietary coverage",
        category: "Catering",
        priority: "High",
        dependencies: ["T3"],
        instruction: `Size refreshments for ${input.guestCount} guests with labeled dietary options.`,
      },
      {
        id: "T5",
        title: "Coordinate AV, equipment & backups",
        category: "Tech & Logistics",
        priority: "Medium",
        dependencies: ["T1", "T2"],
        instruction: "Schedule dedicated soundcheck/AV test at least 45 minutes before doors open.",
      },
      {
        id: "T6",
        title: "Build phased preparation checklist",
        category: "Checklist",
        priority: "Medium",
        dependencies: ["T2", "T3", "T4", "T5"],
        instruction: "Organize tasks into Before, During, and After the event with owners and deadlines.",
      },
    ],
    budgetGuidance: {
      recommendedReservePercent: 8,
      keyPriorities: template.categories.slice(0, 3).map((c) => c.name),
      constraintWarning: budgetAudit.insufficientBudget
        ? `Per-guest budget (${sym}${perGuest}/guest) is below the typical baseline for a ${label}. Prioritize free/owned venue options and light refreshments.`
        : undefined,
    },
  };
}

export function runWorkhorseDemo(
  input: EventInput,
  mastermind: MastermindOutput,
  revisionRound = 1,
  revisionInstructions: string[] = []
): WorkhorsePlan {
  const template = TEMPLATES[input.eventType] ?? TEMPLATES["Other / Custom"];
  const sym = CURRENCIES[input.currency].symbol;

  // On Round 1, omit the Contingency Reserve and start the first main block immediately after setup
  // (or keep a tight transition) so Devil's Advocate performs a genuine QA catch and triggers Round 2!
  const isInitialDraft = revisionRound === 1;

  const rawCategories: BudgetCategory[] = template.categories
    .filter((c) => !(isInitialDraft && c.name === "Contingency Reserve"))
    .map((c, idx) => {
      const weight = isInitialDraft
        ? c.weight / (1 - 0.08) // temporarily absorb reserve into categories in Draft 1
        : c.weight;
      const allocated = Math.floor(input.totalBudget * weight);
      const estimated = Math.round(allocated * 0.94);
      return {
        id: `cat-${idx + 1}`,
        category: c.name,
        allocatedAmount: allocated,
        estimatedCost: estimated,
        percentage: Number((weight * 100).toFixed(1)),
        status: "Estimated",
        notes: c.notes,
      };
    });

  const normalizedBudget = normalizeBudget(rawCategories, input.totalBudget);
  const budgetAudit = auditBudget(
    normalizedBudget.categories,
    input.totalBudget,
    input.guestCount,
    input.eventType,
    input.currency
  );

  const schedule: ScheduleItem[] = template.schedule.map((s, idx) => ({
    id: `sch-${idx + 1}`,
    startTime: s.start,
    endTime: s.end,
    durationMinutes: s.duration,
    activityName: s.title,
    description: s.desc,
    responsibleTeam: s.team,
    requirements: s.reqs,
    phase: s.phase,
  }));

  const checklist: ChecklistItem[] = [
    ...template.beforeChecklist.map((item, idx) => ({
      id: `chk-before-${idx + 1}`,
      phase: "Before the event" as const,
      title: item.title,
      description: item.desc,
      priority: item.priority,
      suggestedDeadline: item.deadline,
      assignedTo: item.team,
      completed: false,
    })),
    ...template.duringChecklist.map((item, idx) => ({
      id: `chk-during-${idx + 1}`,
      phase: "During the event" as const,
      title: item.title,
      description: item.desc,
      priority: item.priority,
      suggestedDeadline: item.deadline,
      assignedTo: item.team,
      completed: false,
    })),
    ...template.afterChecklist.map((item, idx) => ({
      id: `chk-after-${idx + 1}`,
      phase: "After the event" as const,
      title: item.title,
      description: item.desc,
      priority: item.priority,
      suggestedDeadline: item.deadline,
      assignedTo: item.team,
      completed: false,
    })),
  ];

  if (!isInitialDraft) {
    checklist.unshift({
      id: "chk-before-reserve",
      phase: "Before the event",
      title: "Ring-fence contingency reserve & emergency kit",
      description:
        "Keep 8% reserve untouched until event day; pack first-aid, backup cables, and extra stationery.",
      priority: "High",
      suggestedDeadline: "3 days before",
      assignedTo: "Finance & Ops Lead",
      completed: false,
    });
  }

  const label =
    input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType;

  const revisionNote =
    revisionInstructions.length > 0
      ? ` Revised in Round ${revisionRound} to add a dedicated Contingency Reserve and emergency readiness checklist.`
      : "";

  return {
    overviewSummary: `${
      input.eventName ? `${input.eventName} (${label})` : label
    } for ${input.guestCount} guests on ${input.eventDate}${
      input.location ? ` at ${input.location}` : ""
    }. Total planned allocation is ${sym}${normalizedBudget.totalAllocated.toLocaleString()} within your ${sym}${input.totalBudget.toLocaleString()} budget.${revisionNote}`,
    schedule,
    budget: {
      ...normalizedBudget,
      constraintNote: budgetAudit.insufficientBudget
        ? `Tight budget alert: ${sym}${Math.round(
            input.totalBudget / input.guestCount
          )}/guest is lean for a ${label}. Consider free/sponsored venue space or lighter refreshments.`
        : undefined,
    },
    checklist,
  };
}

export function runDevilsAdvocateDemo(
  input: EventInput,
  plan: WorkhorsePlan,
  round: number
): DevilsAdvocateReport {
  const scheduleAudit = auditSchedule(plan.schedule);
  const budgetAudit = auditBudget(
    plan.budget.categories,
    input.totalBudget,
    input.guestCount,
    input.eventType,
    input.currency
  );

  const findings: RiskFinding[] = [];
  const revisionInstructions: string[] = [];

  const hasReserve = plan.budget.categories.some(
    (c) => c.category.toLowerCase().includes("contingency") || c.category.toLowerCase().includes("reserve")
  );

  if (!hasReserve) {
    findings.push({
      id: "risk-no-reserve",
      area: "Budget",
      severity: "High",
      risk: "No contingency reserve allocated in the budget.",
      whyItMatters:
        "Last-minute vendor overages, extra guest plates, or emergency equipment rentals can push total spend over budget.",
      suggestedFix: "Carve out an 8% Contingency Reserve from discretionary categories.",
      resolved: false,
    });
    revisionInstructions.push("Add an 8% Contingency Reserve category without exceeding total budget.");
  } else {
    findings.push({
      id: "risk-reserve-ok",
      area: "Budget",
      severity: "Low",
      risk: "Unexpected vendor or equipment price fluctuations on event day.",
      whyItMatters: "Unplanned costs can erode core experience quality if not buffered.",
      suggestedFix: "Protected 8% Contingency Reserve is now ring-fenced in the budget.",
      resolved: true,
    });
  }

  if (!scheduleAudit.consistent) {
    scheduleAudit.issues.forEach((issue, idx) => {
      findings.push({
        id: `risk-sch-${idx + 1}`,
        area: "Schedule",
        severity: "High",
        risk: issue,
        whyItMatters: "Overlapping or under-buffered sessions cause cascading delays.",
        suggestedFix: "Adjust start/end times and add a 15-minute setup/changeover buffer.",
        resolved: false,
      });
      revisionInstructions.push(issue);
    });
  } else {
    findings.push({
      id: "risk-sch-buffer",
      area: "Schedule",
      severity: "Medium",
      risk: "Check-in bottleneck or speaker/activity changeover delay.",
      whyItMatters: `With ${input.guestCount} guests, slow entry or AV swaps can delay downstream sessions.`,
      suggestedFix: "Dedicated Setup/AV check and Wrap-up blocks are verified with zero time overlaps.",
      resolved: true,
    });
  }

  if (budgetAudit.insufficientBudget) {
    const sym = CURRENCIES[input.currency].symbol;
    findings.push({
      id: "risk-tight-budget",
      area: "Budget",
      severity: "High",
      risk: `Tight per-guest budget (${sym}${Math.round(
        input.totalBudget / input.guestCount
      )}/guest for ${input.guestCount} guests).`,
      whyItMatters:
        "Commercial venue and full-service catering may exceed this ceiling; forcing unrealistic estimates risks mid-planning shortfalls.",
      suggestedFix:
        "Use a campus/community/home venue, opt for light refreshments instead of full meals, or secure sponsor/ticket contributions.",
      resolved: false,
    });
  }

  const hasEmergencyChecklist = plan.checklist.some((c) =>
    c.title.toLowerCase().includes("contingency") || c.title.toLowerCase().includes("emergency")
  );
  if (!hasEmergencyChecklist && round === 1) {
    findings.push({
      id: "risk-emergency-kit",
      area: "Safety",
      severity: "Medium",
      risk: "Missing explicit emergency kit & reserve-protection task in checklist.",
      whyItMatters: "Teams often forget first-aid, backup cables, and reserve sign-off rules under time pressure.",
      suggestedFix: "Add an explicit emergency kit & reserve protection task to the Before-the-event checklist.",
      resolved: false,
    });
    revisionInstructions.push("Add an emergency kit & reserve protection checklist item.");
  }

  const needsRevision = round === 1 && revisionInstructions.length > 0;

  return {
    approvalStatus: needsRevision ? "Needs revision" : "Approved",
    revisionRound: round,
    summary: needsRevision
      ? `Round ${round} review detected ${revisionInstructions.length} fixable gap(s) — returning plan to Workhorse for correction.`
      : budgetAudit.insufficientBudget
      ? `Schedule and budget math are verified (${plan.budget.totalAllocated <= input.totalBudget ? "within cap" : "over cap"}). Note: per-guest budget is tightly constrained and documented honestly in Risk Review.`
      : `All schedule timings, budget math, and preparation checklists passed Round ${round} validation with zero conflicts.`,
    checks: {
      scheduleConsistent: scheduleAudit.consistent,
      budgetCompliant: budgetAudit.compliant,
      checklistComplete: plan.checklist.length >= 6,
      assumptionsRealistic: !budgetAudit.insufficientBudget,
    },
    findings,
    revisionInstructions,
  };
}
