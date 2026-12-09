import { z } from "zod";
import {
  BudgetCategory,
  CURRENCIES,
  CurrencyCode,
  EVENT_TYPES,
  EventInput,
  EventType,
  ScheduleItem,
} from "../types";

export const eventInputSchema = z.object({
  eventType: z.enum(EVENT_TYPES),
  customEventType: z.string().trim().max(80).optional(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid date (YYYY-MM-DD)."),
  totalBudget: z.coerce
    .number()
    .finite("Budget must be a valid number.")
    .positive("Total budget must be greater than zero.")
    .max(1_000_000_000, "Total budget is unrealistically large."),
  currency: z.enum(["INR", "USD", "EUR", "GBP"]).default("INR"),
  guestCount: z.coerce
    .number()
    .int("Number of guests must be a whole number.")
    .min(1, "At least 1 guest is required.")
    .max(500_000, "Guest count exceeds supported limit."),
  eventName: z.string().trim().max(120).optional(),
  location: z.string().trim().max(160).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const priorityField = z.coerce
  .string()
  .default("Medium")
  .transform((s): "High" | "Medium" | "Low" => {
    const low = s.toLowerCase();
    if (low.includes("high")) return "High";
    if (low.includes("low")) return "Low";
    return "Medium";
  });

const schedulePhaseField = z.coerce
  .string()
  .default("Main Event")
  .transform((s): "Setup" | "Main Event" | "Wrap-up" => {
    const low = s.toLowerCase();
    if (low.includes("setup") || low.includes("prep")) return "Setup";
    if (low.includes("wrap") || low.includes("teardown") || low.includes("clean") || low.includes("post")) {
      return "Wrap-up";
    }
    return "Main Event";
  });

const budgetStatusField = z.coerce
  .string()
  .default("Estimated")
  .transform((s): "Estimated" | "Confirmed" => {
    const low = s.toLowerCase();
    if (low.includes("confirm") || low.includes("book") || low.includes("paid")) return "Confirmed";
    return "Estimated";
  });

const checklistPhaseField = z.coerce
  .string()
  .default("Before the event")
  .transform((s): "Before the event" | "During the event" | "After the event" => {
    const low = s.toLowerCase();
    if (low.includes("during")) return "During the event";
    if (low.includes("after") || low.includes("post")) return "After the event";
    return "Before the event";
  });

const findingAreaField = z.coerce
  .string()
  .default("Logistics")
  .transform((s): "Schedule" | "Budget" | "Logistics" | "Safety" | "Checklist" => {
    const low = s.toLowerCase();
    if (low.includes("sched") || low.includes("time")) return "Schedule";
    if (low.includes("budg") || low.includes("cost") || low.includes("money")) return "Budget";
    if (low.includes("safe") || low.includes("emerg") || low.includes("sec")) return "Safety";
    if (low.includes("check")) return "Checklist";
    return "Logistics";
  });

const approvalField = z.coerce
  .string()
  .default("Approved")
  .transform((s): "Approved" | "Needs revision" => {
    const low = s.toLowerCase();
    if (low.includes("need") || low.includes("revis") || low.includes("reject")) return "Needs revision";
    return "Approved";
  });

const hhmmField = z
  .string()
  .transform((v) => {
    const m = v.trim().match(/^(\d{1,2}):(\d{2})/);
    if (!m) return v.trim();
    return `${m[1].padStart(2, "0")}:${m[2]}`;
  })
  .refine((v) => /^\d{2}:\d{2}$/.test(v), "Must be HH:MM");

export const mastermindOutputSchema = z.object({
  strategySummary: z.string().min(10),
  assumptions: z.array(z.string().min(3)).min(2),
  tasks: z
    .array(
      z.object({
        id: z.coerce.string().min(1),
        title: z.string().min(3),
        category: z.string().min(2),
        priority: priorityField,
        dependencies: z.array(z.coerce.string()).default([]),
        instruction: z.string().min(5),
      })
    )
    .min(4),
  budgetGuidance: z.object({
    recommendedReservePercent: z.coerce.number().min(0).max(30),
    keyPriorities: z.array(z.string().min(2)).min(2),
    constraintWarning: z
      .string()
      .nullish()
      .transform((v) => v ?? undefined),
  }),
});

export const scheduleItemSchema = z.object({
  id: z.coerce.string().min(1),
  startTime: hhmmField,
  endTime: hhmmField,
  durationMinutes: z.coerce.number().int().positive(),
  activityName: z.string().min(2),
  description: z.string().min(5),
  responsibleTeam: z.string().min(2),
  requirements: z.array(z.string()).default([]),
  phase: schedulePhaseField,
});

export const budgetCategorySchema = z.object({
  id: z.coerce.string().min(1),
  category: z.string().min(2),
  allocatedAmount: z.coerce.number().min(0),
  estimatedCost: z.coerce.number().min(0),
  percentage: z.coerce.number().min(0).max(100),
  status: budgetStatusField,
  notes: z.string().min(2),
});

export const checklistItemSchema = z.object({
  id: z.coerce.string().min(1),
  phase: checklistPhaseField,
  title: z.string().min(3),
  description: z.string().min(3),
  priority: priorityField,
  suggestedDeadline: z.string().min(2),
  assignedTo: z.string().min(2),
  completed: z.coerce.boolean().default(false),
});

export const workhorsePlanSchema = z.object({
  overviewSummary: z.string().min(15),
  schedule: z.array(scheduleItemSchema).min(4),
  budget: z.object({
    categories: z.array(budgetCategorySchema).min(3),
    totalAllocated: z.coerce.number().min(0),
    totalEstimated: z.coerce.number().min(0),
    remainingBudget: z.coerce.number(),
    constraintNote: z
      .string()
      .nullish()
      .transform((v) => v ?? undefined),
  }),
  checklist: z.array(checklistItemSchema).min(6),
});

export const devilsAdvocateReportSchema = z.object({
  approvalStatus: approvalField,
  revisionRound: z.coerce.number().int().min(1).max(3),
  summary: z.string().min(10),
  checks: z.object({
    scheduleConsistent: z.coerce.boolean(),
    budgetCompliant: z.coerce.boolean(),
    checklistComplete: z.coerce.boolean(),
    assumptionsRealistic: z.coerce.boolean(),
  }),
  findings: z.array(
    z.object({
      id: z.coerce.string().min(1),
      area: findingAreaField,
      severity: priorityField,
      risk: z.string().min(4),
      whyItMatters: z.string().min(4),
      suggestedFix: z.string().min(4),
      resolved: z.coerce.boolean(),
    })
  ),
  revisionInstructions: z.array(z.string()).default([]),
});

export function validateEventInput(
  raw: unknown
): { ok: true; data: EventInput } | { ok: false; errors: Record<string, string>; message: string } {
  const parsed = eventInputSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return {
      ok: false,
      errors,
      message: Object.values(errors)[0] || "Invalid event details.",
    };
  }

  const data = parsed.data;
  const errors: Record<string, string> = {};

  if (data.eventType === "Other / Custom" && (!data.customEventType || data.customEventType.length < 2)) {
    errors.customEventType = "Please specify your custom event type.";
  }

  const [year, month, day] = data.eventDate.split("-").map(Number);
  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    errors.eventDate = "Please enter a valid calendar date.";
  } else {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (candidate < today) {
      errors.eventDate = "Event date cannot be in the past.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      message: Object.values(errors)[0],
    };
  }

  return { ok: true, data };
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export interface ScheduleAuditResult {
  consistent: boolean;
  issues: string[];
}

export function auditSchedule(schedule: ScheduleItem[]): ScheduleAuditResult {
  const issues: string[] = [];
  if (schedule.length === 0) {
    return { consistent: false, issues: ["Schedule has no activities."] };
  }

  let hasSetup = false;
  let hasWrapUp = false;

  for (let i = 0; i < schedule.length; i++) {
    const item = schedule[i];
    const start = timeToMinutes(item.startTime);
    const end = timeToMinutes(item.endTime);

    if (item.phase === "Setup") hasSetup = true;
    if (item.phase === "Wrap-up") hasWrapUp = true;

    if (end <= start) {
      issues.push(`"${item.activityName}" has an end time (${item.endTime}) not after start time (${item.startTime}).`);
    }

    const expectedDuration = end - start;
    if (expectedDuration > 0 && Math.abs(expectedDuration - item.durationMinutes) > 5) {
      issues.push(
        `"${item.activityName}" duration (${item.durationMinutes}m) does not match ${item.startTime}–${item.endTime}.`
      );
    }

    if (i > 0) {
      const prev = schedule[i - 1];
      const prevEnd = timeToMinutes(prev.endTime);
      if (start < prevEnd) {
        issues.push(
          `Schedule conflict: "${item.activityName}" (${item.startTime}) overlaps with "${prev.activityName}" (ends ${prev.endTime}).`
        );
      }
    }
  }

  if (!hasSetup) {
    issues.push("Missing dedicated pre-event Setup / vendor check-in block.");
  }
  if (!hasWrapUp) {
    issues.push("Missing post-event Wrap-up / teardown block.");
  }

  return {
    consistent: issues.length === 0,
    issues,
  };
}

// Minimum realistic per-guest baseline in INR (converted roughly for other currencies)
const CURRENCY_SCALE_TO_INR: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 84,
  EUR: 90,
  GBP: 105,
};

const MIN_PER_GUEST_INR: Record<EventType, number> = {
  "College Fest": 180,
  Workshop: 250,
  "Birthday Party": 350,
  Conference: 600,
  Wedding: 1200,
  Meetup: 150,
  "Other / Custom": 250,
};

export interface BudgetAuditResult {
  compliant: boolean;
  insufficientBudget: boolean;
  totalAllocated: number;
  remainingBudget: number;
  issues: string[];
  perGuestInr: number;
  recommendedMinimumInr: number;
}

export function auditBudget(
  categories: BudgetCategory[],
  totalBudget: number,
  guestCount: number,
  eventType: EventType,
  currency: CurrencyCode
): BudgetAuditResult {
  const issues: string[] = [];
  const totalAllocated = Math.round(categories.reduce((acc, c) => acc + c.allocatedAmount, 0));
  const remainingBudget = Math.round(totalBudget - totalAllocated);

  if (totalAllocated > totalBudget) {
    issues.push(
      `Total allocated (${CURRENCIES[currency].symbol}${totalAllocated.toLocaleString()}) exceeds total budget (${CURRENCIES[currency].symbol}${totalBudget.toLocaleString()}).`
    );
  }

  const hasReserve = categories.some((c) => c.category.toLowerCase().includes("contingency") || c.category.toLowerCase().includes("reserve"));
  if (!hasReserve) {
    issues.push("No contingency reserve category is allocated for unexpected expenses.");
  }

  const budgetInInr = totalBudget * CURRENCY_SCALE_TO_INR[currency];
  const perGuestInr = budgetInInr / Math.max(1, guestCount);
  const minPerGuest = MIN_PER_GUEST_INR[eventType] ?? 250;
  const recommendedMinimumInr = minPerGuest * guestCount;
  const insufficientBudget = perGuestInr < minPerGuest * 0.7;

  if (insufficientBudget) {
    const sym = CURRENCIES[currency].symbol;
    const minInCurrency = Math.ceil(recommendedMinimumInr / CURRENCY_SCALE_TO_INR[currency]);
    issues.push(
      `Budget is tightly constrained for ${guestCount} guests (${sym}${Math.round(totalBudget / guestCount)}/guest). A ${eventType} typically needs at least ${sym}${minInCurrency.toLocaleString()} or a reduced scope (e.g. campus/free venue, light refreshments, or sponsor support).`
    );
  }

  return {
    compliant: totalAllocated <= totalBudget,
    insufficientBudget,
    totalAllocated,
    remainingBudget,
    issues,
    perGuestInr,
    recommendedMinimumInr,
  };
}

export function normalizeBudget(
  categories: BudgetCategory[],
  totalBudget: number
): {
  categories: BudgetCategory[];
  totalAllocated: number;
  totalEstimated: number;
  remainingBudget: number;
} {
  let sum = categories.reduce((acc, c) => acc + Math.max(0, Math.round(c.allocatedAmount)), 0);

  // If sum exceeds totalBudget, scale down proportionally so totalAllocated never exceeds totalBudget
  const factor = sum > totalBudget && sum > 0 ? totalBudget / sum : 1;

  const normalized = categories.map((c) => {
    const allocatedAmount = Math.floor(Math.max(0, c.allocatedAmount) * factor);
    const estimatedCost = Math.min(allocatedAmount, Math.round(Math.max(0, c.estimatedCost) * factor));
    const percentage = totalBudget > 0 ? Number(((allocatedAmount / totalBudget) * 100).toFixed(1)) : 0;
    return {
      ...c,
      allocatedAmount,
      estimatedCost,
      percentage,
    };
  });

  sum = normalized.reduce((acc, c) => acc + c.allocatedAmount, 0);
  const totalEstimated = normalized.reduce((acc, c) => acc + c.estimatedCost, 0);
  const remainingBudget = Math.max(0, Math.round(totalBudget - sum));

  return {
    categories: normalized,
    totalAllocated: sum,
    totalEstimated,
    remainingBudget,
  };
}
