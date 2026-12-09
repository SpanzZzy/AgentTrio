import { PlanResponse } from "./types";

export const ACTIVE_PLAN_KEY = "agent-trio-active-plan-v1";
export const SAVED_PLANS_KEY = "agent-trio-saved-plans-v1";
const MAX_SAVED_PLANS = 12;

function isValidPlanShape(val: unknown): val is PlanResponse {
  if (!val || typeof val !== "object") return false;
  const obj = val as Record<string, unknown>;
  if (typeof obj.id !== "string" || typeof obj.input !== "object" || obj.input === null) {
    return false;
  }
  const plan = obj.plan as Record<string, unknown> | null | undefined;
  const review = obj.review as Record<string, unknown> | null | undefined;
  return Boolean(
    plan &&
      typeof plan === "object" &&
      Array.isArray(plan.schedule) &&
      Array.isArray(plan.checklist) &&
      typeof plan.budget === "object" &&
      plan.budget !== null &&
      review &&
      typeof review === "object"
  );
}

export function loadSavedPlans(): PlanResponse[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SAVED_PLANS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidPlanShape) : [];
  } catch {
    return [];
  }
}

export function persistSavedPlans(plans: PlanResponse[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(plans.slice(0, MAX_SAVED_PLANS)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActivePlan(): PlanResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ACTIVE_PLAN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidPlanShape(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function persistActivePlan(plan: PlanResponse | null): void {
  if (typeof window === "undefined") return;
  try {
    if (plan) {
      localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(plan));
    } else {
      localStorage.removeItem(ACTIVE_PLAN_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAllStoredPlans(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SAVED_PLANS_KEY);
    localStorage.removeItem(ACTIVE_PLAN_KEY);
  } catch {
    // Ignore
  }
}
