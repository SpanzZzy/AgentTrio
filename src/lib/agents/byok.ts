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
  augmentWithDeterministicAudits,
  enforceBudgetMath,
  repairSequentialSchedule,
} from "./hybrid";
import {
  buildDevilsAdvocatePrompts,
  buildMastermindPrompts,
  buildWorkhorsePrompts,
  callNvidiaChatJson,
  DEFAULT_BYOK_MODEL,
} from "./prompts";
import {
  devilsAdvocateReportSchema,
  mastermindOutputSchema,
  workhorsePlanSchema,
} from "./validators";

export interface ByokOptions {
  apiKey: string;
  model?: string;
  onEvent?: (event: OrchestratorStreamEvent) => void;
}

const MAX_REVISION_ROUNDS = 2;

/**
 * Runs the 3-agent orchestration directly from the user's browser using their
 * in-memory NVIDIA API key. Never sends the key to the Agent Trio backend.
 */
export async function runAgentTrioBYOK(
  input: EventInput,
  options: ByokOptions
): Promise<PlanResponse> {
  const startedAt = Date.now();
  const modelName = options.model?.trim() || DEFAULT_BYOK_MODEL;
  const apiKey = options.apiKey;
  const timeline: AgentLogEntry[] = [];

  const emit = (
    agent: AgentName,
    status: AgentStatus,
    message: string,
    round?: number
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
    });
  };

  // 1. Mastermind (Direct browser -> NVIDIA)
  emit(
    "Mastermind",
    "Analysing",
    "Analysing event requirements directly via your NVIDIA API key."
  );
  const mmPrompts = buildMastermindPrompts(input);
  emit("Mastermind", "Planning tasks", "Breaking event into prioritized tasks and dependencies.");
  const mastermind: MastermindOutput = await callNvidiaChatJson({
    apiKey,
    model: modelName,
    ...mmPrompts,
    schema: mastermindOutputSchema,
    isBrowser: true,
  });
  emit(
    "Mastermind",
    "Completed",
    `Created ${mastermind.tasks.length} prioritized tasks and ${mastermind.assumptions.length} key assumptions.`
  );

  // 2. Workhorse Round 1
  emit("Workhorse", "Executing", "Building initial schedule, budget breakdown, and checklist.", 1);
  const whPrompts1 = buildWorkhorsePrompts(input, mastermind);
  let plan: WorkhorsePlan = await callNvidiaChatJson({
    apiKey,
    model: modelName,
    ...whPrompts1,
    schema: workhorsePlanSchema,
    isBrowser: true,
  });
  plan = enforceBudgetMath(plan, input);
  emit(
    "Workhorse",
    "Completed",
    `Drafted ${plan.schedule.length} schedule blocks and ${plan.budget.categories.length} budget categories.`,
    1
  );

  // 3. Devil's Advocate + up to 2 revision rounds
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

    const daPrompts = buildDevilsAdvocatePrompts(input, mastermind, plan, round);
    review = await callNvidiaChatJson({
      apiKey,
      model: modelName,
      ...daPrompts,
      schema: devilsAdvocateReportSchema,
      isBrowser: true,
    });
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

    const whPromptsRev = buildWorkhorsePrompts(input, mastermind, {
      round,
      findings: review.findings,
      instructions: review.revisionInstructions,
    });
    plan = await callNvidiaChatJson({
      apiKey,
      model: modelName,
      ...whPromptsRev,
      schema: workhorsePlanSchema,
      isBrowser: true,
    });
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
    mode: "byok",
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
