import { DevilsAdvocateReport, EventInput, MastermindOutput, WorkhorsePlan } from "../types";
import {
  AIProviderError,
  buildDevilsAdvocatePrompts,
  buildMastermindPrompts,
  buildWorkhorsePrompts,
  callNvidiaChatJson,
  DEFAULT_SERVER_MODEL,
} from "./prompts";
import {
  devilsAdvocateReportSchema,
  mastermindOutputSchema,
  workhorsePlanSchema,
} from "./validators";

export { AIProviderError };

export function isNvidiaConfigured(): boolean {
  const key = process.env.NVIDIA_API_KEY?.trim();
  return Boolean(key && key.length > 10 && !key.includes("your_nvidia_api_key"));
}

export function getNvidiaModelName(): string {
  return process.env.NVIDIA_MODEL?.trim() || DEFAULT_SERVER_MODEL;
}

export async function runMastermindAI(input: EventInput): Promise<MastermindOutput> {
  const apiKey = process.env.NVIDIA_API_KEY?.trim() || "";
  const { systemPrompt, userPrompt } = buildMastermindPrompts(input);
  return callNvidiaChatJson({
    apiKey,
    model: getNvidiaModelName(),
    systemPrompt,
    userPrompt,
    schema: mastermindOutputSchema,
    isBrowser: false,
  });
}

export async function runWorkhorseAI(
  input: EventInput,
  mastermind: MastermindOutput,
  revisionContext?: {
    round: number;
    findings: DevilsAdvocateReport["findings"];
    instructions: string[];
  }
): Promise<WorkhorsePlan> {
  const apiKey = process.env.NVIDIA_API_KEY?.trim() || "";
  const { systemPrompt, userPrompt } = buildWorkhorsePrompts(input, mastermind, revisionContext);
  return callNvidiaChatJson({
    apiKey,
    model: getNvidiaModelName(),
    systemPrompt,
    userPrompt,
    schema: workhorsePlanSchema,
    isBrowser: false,
  });
}

export async function runDevilsAdvocateAI(
  input: EventInput,
  mastermind: MastermindOutput,
  plan: WorkhorsePlan,
  round: number
): Promise<DevilsAdvocateReport> {
  const apiKey = process.env.NVIDIA_API_KEY?.trim() || "";
  const { systemPrompt, userPrompt } = buildDevilsAdvocatePrompts(input, mastermind, plan, round);
  return callNvidiaChatJson({
    apiKey,
    model: getNvidiaModelName(),
    systemPrompt,
    userPrompt,
    schema: devilsAdvocateReportSchema,
    isBrowser: false,
  });
}
