import { EventInput, OrchestratorStreamEvent, PlanResponse } from "../types";
import {
  runDevilsAdvocateDemo,
  runMastermindDemo,
  runWorkhorseDemo,
} from "./demo";
import {
  AIProviderError,
  getNvidiaModelName,
  isNvidiaConfigured,
  runDevilsAdvocateAI,
  runMastermindAI,
  runWorkhorseAI,
} from "./nvidia";
import { sanitizeSecrets } from "./prompts";
import { executeThreeAgentWorkflow } from "./workflow";

export interface OrchestratorOptions {
  forceDemo?: boolean;
  onEvent?: (event: OrchestratorStreamEvent) => void;
}

export async function runAgentTrio(
  input: EventInput,
  options: OrchestratorOptions = {}
): Promise<PlanResponse> {
  const useAI = !options.forceDemo && isNvidiaConfigured();
  const mode = useAI ? "ai" : "demo";
  const modelName = useAI ? getNvidiaModelName() : undefined;

  return executeThreeAgentWorkflow(
    input,
    {
      mode,
      modelName,
      runMastermind: (evt) => (useAI ? runMastermindAI(evt) : Promise.resolve(runMastermindDemo(evt))),
      runWorkhorse: (evt, mm, rev) =>
        useAI
          ? runWorkhorseAI(evt, mm, rev)
          : Promise.resolve(runWorkhorseDemo(evt, mm, rev?.round ?? 1, rev?.instructions ?? [])),
      runDevilsAdvocate: (evt, mm, plan, round) =>
        useAI
          ? runDevilsAdvocateAI(evt, mm, plan, round)
          : Promise.resolve(runDevilsAdvocateDemo(evt, plan, round)),
    },
    options.onEvent
  );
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
