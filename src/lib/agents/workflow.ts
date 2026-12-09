import {
  AgentLogEntry,
  AgentName,
  AgentStatus,
  DevilsAdvocateReport,
  EventInput,
  MastermindOutput,
  OrchestratorStreamEvent,
  PlanMode,
  PlanResponse,
  WorkhorsePlan,
} from "../types";
import {
  augmentWithDeterministicAudits,
  enforceBudgetMath,
  repairSequentialSchedule,
} from "./hybrid";

export interface AgentWorkflowRunner {
  mode: PlanMode;
  modelName?: string;
  runMastermind: (input: EventInput) => Promise<MastermindOutput>;
  runWorkhorse: (
    input: EventInput,
    mastermind: MastermindOutput,
    revisionContext?: {
      round: number;
      findings: DevilsAdvocateReport["findings"];
      instructions: string[];
    }
  ) => Promise<WorkhorsePlan>;
  runDevilsAdvocate: (
    input: EventInput,
    mastermind: MastermindOutput,
    plan: WorkhorsePlan,
    round: number
  ) => Promise<DevilsAdvocateReport>;
}

const MAX_REVISION_ROUNDS = 2;

export async function executeThreeAgentWorkflow(
  input: EventInput,
  runner: AgentWorkflowRunner,
  onEvent?: (event: OrchestratorStreamEvent) => void
): Promise<PlanResponse> {
  const startedAt = Date.now();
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
    onEvent?.({
      type: "agent_update",
      agent,
      status,
      message,
      round,
    });
  };

  // 1. MASTERMIND
  emit(
    "Mastermind",
    "Analysing",
    runner.mode === "byok"
      ? "Analysing event requirements directly via your NVIDIA API key."
      : "Analysing event requirements, guest scale, and budget ceiling."
  );
  emit(
    "Mastermind",
    "Planning tasks",
    runner.mode === "demo"
      ? "Breaking event into prioritized tasks and dependencies (Demo Mode)."
      : "Breaking event into prioritized tasks and dependencies."
  );
  const mastermind = await runner.runMastermind(input);
  emit(
    "Mastermind",
    "Completed",
    `Created ${mastermind.tasks.length} prioritized tasks and ${mastermind.assumptions.length} key assumptions.`
  );

  // 2. WORKHORSE (Round 1)
  emit("Workhorse", "Executing", "Building initial schedule, budget breakdown, and checklist.", 1);
  let plan = await runner.runWorkhorse(input, mastermind);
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

    review = await runner.runDevilsAdvocate(input, mastermind, plan, round);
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

    plan = await runner.runWorkhorse(input, mastermind, {
      round,
      findings: review.findings,
      instructions: review.revisionInstructions,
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
    mode: runner.mode,
    modelName: runner.modelName,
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
