export const EVENT_TYPES = [
  "College Fest",
  "Workshop",
  "Birthday Party",
  "Conference",
  "Wedding",
  "Meetup",
  "Other / Custom",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export const CURRENCIES = {
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee" },
  USD: { code: "USD", symbol: "$", name: "US Dollar" },
  EUR: { code: "EUR", symbol: "€", name: "Euro" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound" },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

export interface EventInput {
  eventType: EventType;
  customEventType?: string;
  eventDate: string;
  totalBudget: number;
  currency: CurrencyCode;
  guestCount: number;
  eventName?: string;
  location?: string;
  notes?: string;
}

export interface MastermindTask {
  id: string;
  title: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  dependencies: string[];
  instruction: string;
}

export interface MastermindOutput {
  strategySummary: string;
  assumptions: string[];
  tasks: MastermindTask[];
  budgetGuidance: {
    recommendedReservePercent: number;
    keyPriorities: string[];
    constraintWarning?: string;
  };
}

export interface ScheduleItem {
  id: string;
  startTime: string; // HH:MM (24-hour)
  endTime: string; // HH:MM (24-hour)
  durationMinutes: number;
  activityName: string;
  description: string;
  responsibleTeam: string;
  requirements: string[];
  phase: "Setup" | "Main Event" | "Wrap-up";
}

export interface BudgetCategory {
  id: string;
  category: string;
  allocatedAmount: number;
  estimatedCost: number;
  percentage: number;
  status: "Estimated" | "Confirmed";
  notes: string;
}

export interface ChecklistItem {
  id: string;
  phase: "Before the event" | "During the event" | "After the event";
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  suggestedDeadline: string;
  assignedTo: string;
  completed: boolean;
}

export interface WorkhorsePlan {
  overviewSummary: string;
  schedule: ScheduleItem[];
  budget: {
    categories: BudgetCategory[];
    totalAllocated: number;
    totalEstimated: number;
    remainingBudget: number;
    constraintNote?: string;
  };
  checklist: ChecklistItem[];
}

export interface RiskFinding {
  id: string;
  area: "Schedule" | "Budget" | "Logistics" | "Safety" | "Checklist";
  severity: "High" | "Medium" | "Low";
  risk: string;
  whyItMatters: string;
  suggestedFix: string;
  resolved: boolean;
}

export interface DevilsAdvocateReport {
  approvalStatus: "Approved" | "Needs revision";
  revisionRound: number;
  summary: string;
  checks: {
    scheduleConsistent: boolean;
    budgetCompliant: boolean;
    checklistComplete: boolean;
    assumptionsRealistic: boolean;
  };
  findings: RiskFinding[];
  revisionInstructions: string[];
}

export type AgentName = "Mastermind" | "Workhorse" | "DevilsAdvocate";

export type AgentStatus =
  | "Waiting"
  | "Analysing"
  | "Planning tasks"
  | "Executing"
  | "Reviewing"
  | "Needs revision"
  | "Approved"
  | "Completed";

export interface AgentLogEntry {
  timestamp: string;
  agent: AgentName;
  status: AgentStatus;
  message: string;
  round?: number;
}

export type PlanMode = "ai" | "byok" | "demo";
export type ProviderPreference = "auto" | "app" | "byok" | "demo";
export type ThemePreference = "dark" | "light" | "system";

export interface PlanResponse {
  id: string;
  mode: PlanMode;
  modelName?: string;
  elapsedMs?: number;
  createdAt: string;
  input: EventInput;
  mastermind: MastermindOutput;
  plan: WorkhorsePlan;
  review: DevilsAdvocateReport;
  revisionRounds: number;
  issuesIdentified: number;
  issuesResolved: number;
  timeline: AgentLogEntry[];
}

export type OrchestratorStreamEvent =
  | {
      type: "agent_update";
      agent: AgentName;
      status: AgentStatus;
      message: string;
      round?: number;
      detail?: string;
    }
  | {
      type: "complete";
      data: PlanResponse;
    }
  | {
      type: "error";
      error: string;
      code: string;
      canUseDemoFallback: boolean;
    };
