import { EventInput, OrchestratorStreamEvent, PlanResponse } from "../types";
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
import { executeThreeAgentWorkflow } from "./workflow";

export interface ByokOptions {
  apiKey: string;
  model?: string;
  onEvent?: (event: OrchestratorStreamEvent) => void;
}

/**
 * Runs the 3-agent orchestration directly from the user's browser using their
 * in-memory NVIDIA API key. Never sends the key to the Agent Trio backend.
 */
export async function runAgentTrioBYOK(
  input: EventInput,
  options: ByokOptions
): Promise<PlanResponse> {
  const modelName = options.model?.trim() || DEFAULT_BYOK_MODEL;
  const apiKey = options.apiKey;

  return executeThreeAgentWorkflow(
    input,
    {
      mode: "byok",
      modelName,
      runMastermind: (evt) =>
        callNvidiaChatJson({
          apiKey,
          model: modelName,
          ...buildMastermindPrompts(evt),
          schema: mastermindOutputSchema,
          isBrowser: true,
        }),
      runWorkhorse: (evt, mm, rev) =>
        callNvidiaChatJson({
          apiKey,
          model: modelName,
          ...buildWorkhorsePrompts(evt, mm, rev),
          schema: workhorsePlanSchema,
          isBrowser: true,
        }),
      runDevilsAdvocate: (evt, mm, plan, round) =>
        callNvidiaChatJson({
          apiKey,
          model: modelName,
          ...buildDevilsAdvocatePrompts(evt, mm, plan, round),
          schema: devilsAdvocateReportSchema,
          isBrowser: true,
        }),
    },
    options.onEvent
  );
}
