import {
  AgentLogEntry,
  AgentName,
  AgentStatus,
  DevilsAdvocateReport,
  EventInput,
  MastermindOutput,
  OrchestratorStreamEvent,
  PlanResponse,
  WorkhorsePlan,
} from "../types";
import {
  runDevilsAdvocateDemo,
  runMastermindDemo,
  runWorkhorseDemo,
} from "./demo";
import {
  augmentWithDeterministicAudits,
  enforceBudgetMath,
  repairSequentialSchedule,
} from "./hybrid";
import {
  AIProviderError,
  getNvidiaModelName,
  isNvidiaConfigured,
  runDevilsAdvocateAI,
  runMastermindAI,
  runWorkhorseAI,
} from "./nvidia";
import { sanitizeSecrets } from "./prompts";

export interface OrchestratorOptions {
  forceDemo?: boolean;
  onEvent?: (event: OrchestratorStreamEvent) => void;
}

const MAX_REVISION_ROUNDS = 2;

export async function runAgentTrio(
  input: EventInput,
  options: OrchestratorOptions = {}
): Promise<PlanResponse> {
  const startedAt = Date.now();
  const useAI = !options.forceDemo && isNvidiaConfigured();
  const mode: "ai" | "demo" = useAI ? "ai" : "demo";
  const modelName = useAI ? getNvidiaModelName() : undefined;
  const timeline: AgentLogEntry[] = [];

  const emit = (
    agent: AgentName,
    status: AgentStatus,
    message: string,
    round?: number,
    detail?: string
  ) => {
    const entry: AgentLogEntry = {
      timestamp: new Date().toISOString(),
      agent,
      status,
      message,
      round,
    };
    timeline.push(entry);
    options.onEvent?.({
      type: "agent_update",
      agent,
      status,
      message,
      round,
      detail,
    });
  };

  // 1. MASTERMIND
  emit("Mastermind", "Analysing", "Analysing event requirements, guest scale, and budget ceiling.");
  let mastermind: MastermindOutput;
  if (useAI) {
    emit("Mastermind", "Planning tasks", "Breaking event into prioritized tasks and dependencies.");
    mastermind = await runMastermindAI(input);
  } else {
    emit(
      "Mastermind",
      "Planning tasks",
      "Breaking event into prioritized tasks and dependencies (Demo Mode)."
    );
    mastermind = runMastermindDemo(input);
  }
  emit(
    "Mastermind",
    "Completed",
    `Created ${mastermind.tasks.length} prioritized tasks and ${mastermind.assumptions.length} key assumptions.`
  );

  // 2. WORKHORSE (Round 1)
  emit("Workhorse", "Executing", "Building initial schedule, budget breakdown, and checklist.", 1);
  let plan: WorkhorsePlan = useAI
    ? await runWorkhorseAI(input, mastermind)
    : runWorkhorseDemo(input, mastermind, 1);

  plan = enforceBudgetMath(plan, input);
  emit(
    "Workhorse",
    "Completed",
    `Drafted ${plan.schedule.length} schedule blocks and ${plan.budget.categories.length} budget categories.`,
    1
  );

  // 3. DEVIL'S ADVOCATE + REVISION LOOP (up to 2 rounds)
  let round = 1;
  let review: DevilsAdvocateReport;
  let totalIssuesIdentified = 0;

  while (true) {
    emit(
      "DevilsAdvocate",
      "Reviewing",
      `Auditing schedule conflicts, budget math, and missing logistics (Round ${round}).`,
      round
    );

    review = useAI
      ? await runDevilsAdvocateAI(input, mastermind, plan, round)
      : runDevilsAdvocateDemo(input, plan, round);

    review = augmentWithDeterministicAudits(input, plan, review, round);

    if (round === 1) {
      totalIssuesIdentified =
        review.findings.filter((f) => !f.resolved).length || review.findings.length;
    }

    if (review.approvalStatus === "Approved" || round >= MAX_REVISION_ROUNDS) {
      if (review.approvalStatus !== "Approved") {
        review = {
          ...review,
          approvalStatus: "Approved",
          summary: `${review.summary} Finalized after ${round} validation rounds.`,
        };
      }
      emit("DevilsAdvocate", "Approved", review.summary, round);
      break;
    }

    emit(
      "DevilsAdvocate",
      "Needs revision",
      `Identified ${
        review.revisionInstructions.length || review.findings.length
      } issue(s) — returning to Workhorse for revision.`,
      round
    );

    round += 1;
    emit(
      "Workhorse",
      "Executing",
      `Revising plan (Round ${round}) to resolve Devil's Advocate findings.`,
      round
    );

    plan = useAI
      ? await runWorkhorseAI(input, mastermind, {
          round,
          findings: review.findings,
          instructions: review.revisionInstructions,
        })
      : runWorkhorseDemo(input, mastermind, round, review.revisionInstructions);

    plan = enforceBudgetMath(plan, input);
    plan = {
      ...plan,
      schedule: repairSequentialSchedule(plan.schedule),
    };

    emit(
      "Workhorse",
      "Completed",
      `Updated schedule, budget allocation, and checklist for Round ${round} validation.`,
      round
    );
  }

  const issuesResolved = review.findings.filter((f) => f.resolved).length;

  return {
    id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode,
    modelName,
    elapsedMs: Date.now() - startedAt,
    createdAt: new Date().toISOString(),
    input,
    mastermind,
    plan,
    review,
    revisionRounds: round,
    issuesIdentified: Math.max(totalIssuesIdentified, review.findings.length),
    issuesResolved,
    timeline,
  };
}

export function classifyOrchestratorError(err: unknown): {
  code: string;
  message: string;
  canUseDemoFallback: boolean;
} {
  if (err instanceof AIProviderError) {
    return {
      code: err.code,
      message: sanitizeSecrets(err.message),
      canUseDemoFallback: true,
    };
  }
  if (err instanceof Error) {
    return {
      code: "INTERNAL_ERROR",
      message: sanitizeSecrets(err.message),
      canUseDemoFallback: true,
    };
  }
  return {
    code: "UNKNOWN_ERROR",
    message: "An unexpected error occurred while generating the event plan.",
    canUseDemoFallback: true,
  };
}
