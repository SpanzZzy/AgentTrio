import {
  CURRENCIES,
  DevilsAdvocateReport,
  EventInput,
  MastermindOutput,
  WorkhorsePlan,
} from "../types";

export const NVIDIA_ENDPOINT = "https://integrate.api.nvidia.com/v1/chat/completions";
export const DEFAULT_BYOK_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";
export const DEFAULT_SERVER_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";

export class AIProviderError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "AIProviderError";
  }
}

export function sanitizeSecrets(text: string): string {
  return text
    .replace(/nvapi-[A-Za-z0-9_-]+/g, "nvapi-[REDACTED]")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]");
}

export function extractJsonObject(text: string): string {
  const trimmed = text.trim();
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  if (withoutFences.startsWith("{") && withoutFences.endsWith("}")) {
    return withoutFences;
  }

  const firstBrace = withoutFences.indexOf("{");
  const lastBrace = withoutFences.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return withoutFences.slice(firstBrace, lastBrace + 1);
  }
  return withoutFences;
}

function parseJsonResilient(rawText: string): unknown {
  const candidate = extractJsonObject(rawText);
  try {
    return JSON.parse(candidate);
  } catch {
    // Retry after stripping common LLM trailing commas
    const cleaned = candidate.replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(cleaned);
  }
}

export interface SafeSchema<T> {
  safeParse: (
    data: unknown
  ) =>
    | { success: true; data: T }
    | { success: false; error: { issues: Array<{ message?: string }> } };
}

export async function callNvidiaChatJson<T>(params: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  schema: SafeSchema<T>;
  timeoutMs?: number;
  isBrowser?: boolean;
}): Promise<T> {
  const {
    apiKey,
    model,
    systemPrompt,
    userPrompt,
    schema,
    timeoutMs = 55_000,
    isBrowser = false,
  } = params;

  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new AIProviderError("MISSING_KEY", "NVIDIA API key is missing.");
  }

  let lastError: AIProviderError | null = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let res: Response;
    try {
      res = await fetch(NVIDIA_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${trimmedKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          max_tokens: 8192,
          temperature: 0.2,
          seed: 0,
          stream: false,
          reasoning_effort: model.includes("kimi") ? "low" : "none",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === "AbortError") {
        lastError = new AIProviderError("TIMEOUT", "NVIDIA API request timed out. Please retry.");
        continue;
      }
      if (isBrowser) {
        throw new AIProviderError(
          "CORS_BLOCKED",
          "Direct browser request to NVIDIA's API (integrate.api.nvidia.com) was blocked by browser CORS policy or network restrictions. NVIDIA's endpoint does not send Access-Control-Allow-Origin headers for browser requests. To protect your privacy, Agent Trio will never send your personal key to our server."
        );
      }
      lastError = new AIProviderError(
        "NETWORK_ERROR",
        "Unable to reach NVIDIA API. Check network connectivity."
      );
      continue;
    }
    clearTimeout(timer);

    if (!res.ok) {
      const bodyText = sanitizeSecrets(await res.text().catch(() => ""));
      const isAuth = res.status === 401 || res.status === 403;
      const err = new AIProviderError(
        isAuth ? "AUTH_ERROR" : "API_ERROR",
        `NVIDIA API returned ${res.status}: ${bodyText.slice(0, 180) || res.statusText}`
      );
      if (isAuth || res.status === 400 || res.status === 429) {
        throw err;
      }
      lastError = err;
      continue;
    }

    let payload: {
      choices?: Array<{
        message?: { content?: string | null };
      }>;
    };
    try {
      payload = await res.json();
    } catch {
      lastError = new AIProviderError("INVALID_RESPONSE", "NVIDIA API returned a non-JSON HTTP body.");
      continue;
    }

    const rawText = payload.choices?.[0]?.message?.content;
    if (!rawText) {
      lastError = new AIProviderError("INVALID_RESPONSE", "NVIDIA API returned an empty completion.");
      continue;
    }

    let parsedJson: unknown;
    try {
      parsedJson = parseJsonResilient(rawText);
    } catch {
      lastError = new AIProviderError("INVALID_RESPONSE", "Model output was not valid JSON.");
      continue;
    }

    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      lastError = new AIProviderError(
        "INVALID_RESPONSE",
        `Model output failed schema validation: ${validated.error.issues[0]?.message ?? "unknown"}`
      );
      continue;
    }

    return validated.data;
  }

  throw lastError ?? new AIProviderError("NETWORK_ERROR", "NVIDIA API request failed.");
}

export function describeEvent(input: EventInput): string {
  const sym = CURRENCIES[input.currency].symbol;
  const label =
    input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType;
  return [
    `Event Type: ${label}`,
    input.eventName ? `Event Name: ${input.eventName}` : null,
    `Event Date: ${input.eventDate}`,
    `Total Budget: ${sym}${input.totalBudget.toLocaleString()} (${input.currency})`,
    `Guest Count: ${input.guestCount}`,
    input.location ? `Location / Venue: ${input.location}` : null,
    input.notes ? `Additional Requirements: ${input.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildMastermindPrompts(input: EventInput) {
  const systemPrompt = `You are Mastermind, Agent 1 of Agent Trio (Strategic Planner & Task Coordinator).
Your job: analyse the user's event details, surface key planning assumptions, flag any tight budget/guest constraints, and break the event into 6-9 concrete, ordered tasks with dependencies for the Workhorse agent.
Respond with ONLY a raw valid JSON object (no markdown fences, no prose) matching this exact TypeScript shape:
{
  "strategySummary": string,
  "assumptions": string[],
  "tasks": [
    {
      "id": string (e.g. "T1"),
      "title": string,
      "category": string,
      "priority": "High" | "Medium" | "Low",
      "dependencies": string[],
      "instruction": string
    }
  ],
  "budgetGuidance": {
    "recommendedReservePercent": number (5 to 15),
    "keyPriorities": string[],
    "constraintWarning": string (optional, include if budget per guest is very tight)
  }
}`;

  const userPrompt = `Analyse this event and create the strategic task breakdown for Workhorse:\n\n${describeEvent(
    input
  )}`;

  return { systemPrompt, userPrompt };
}

export function buildWorkhorsePrompts(
  input: EventInput,
  mastermind: MastermindOutput,
  revisionContext?: {
    round: number;
    findings: DevilsAdvocateReport["findings"];
    instructions: string[];
  }
) {
  const sym = CURRENCIES[input.currency].symbol;
  const systemPrompt = `You are Workhorse, Agent 2 of Agent Trio (Execution & Plan Generator).
Your job: execute Mastermind's tasks to produce a complete, practical event plan with:
1. A chronological schedule (24-hour HH:MM startTime and endTime, NO overlapping times, include Setup and Wrap-up blocks, realistic durations).
2. A mathematically exact budget breakdown in ${input.currency} (${sym}). CRITICAL: sum(categories.allocatedAmount) MUST BE <= ${input.totalBudget}. Include a Contingency Reserve category. remainingBudget = ${input.totalBudget} - totalAllocated.
3. An actionable checklist grouped into "Before the event", "During the event", and "After the event", with completed: false.

Respond with ONLY a raw valid JSON object (no markdown fences, no prose) matching:
{
  "overviewSummary": string,
  "schedule": [
    {
      "id": string,
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "durationMinutes": number,
      "activityName": string,
      "description": string,
      "responsibleTeam": string,
      "requirements": string[],
      "phase": "Setup" | "Main Event" | "Wrap-up"
    }
  ],
  "budget": {
    "categories": [
      {
        "id": string,
        "category": string,
        "allocatedAmount": number,
        "estimatedCost": number,
        "percentage": number,
        "status": "Estimated" | "Confirmed",
        "notes": string
      }
    ],
    "totalAllocated": number,
    "totalEstimated": number,
    "remainingBudget": number,
    "constraintNote": string (optional)
  },
  "checklist": [
    {
      "id": string,
      "phase": "Before the event" | "During the event" | "After the event",
      "title": string,
      "description": string,
      "priority": "High" | "Medium" | "Low",
      "suggestedDeadline": string,
      "assignedTo": string,
      "completed": false
    }
  ]
}`;

  const revisionBlock = revisionContext
    ? `\n\nREVISION ROUND ${revisionContext.round}: Devil's Advocate rejected the previous draft. Fix EVERY issue below:\nInstructions:\n${revisionContext.instructions
        .map((i) => `- ${i}`)
        .join("\n")}\nFindings:\n${revisionContext.findings
        .map((f) => `- [${f.severity}] ${f.risk}: ${f.suggestedFix}`)
        .join("\n")}`
    : "";

  const userPrompt = `Event Details:\n${describeEvent(
    input
  )}\n\nMastermind Plan:\n${JSON.stringify(mastermind)}${revisionBlock}`;

  return { systemPrompt, userPrompt };
}

export function buildDevilsAdvocatePrompts(
  input: EventInput,
  mastermind: MastermindOutput,
  plan: WorkhorsePlan,
  round: number
) {
  const systemPrompt = `You are Devil's Advocate, Agent 3 of Agent Trio (Quality Assurance, Validation & Risk Detection).
Your job: critically audit Workhorse's event plan against the user's constraints (${input.guestCount} guests, ${input.totalBudget} ${input.currency}, ${input.eventType}).
Check for:
- Schedule overlaps, missing setup/teardown buffers, or unrealistic durations.
- Budget overruns (totalAllocated > ${input.totalBudget}), missing contingency reserve, or insufficient per-guest budget.
- Missing critical tasks or safety/logistics risks.
If this is Round 1 and you find fixable issues in schedule, budget, or checklist, set approvalStatus to "Needs revision" and provide clear revisionInstructions. If this is Round 2+ or all fixable issues are resolved, set approvalStatus to "Approved" (while still honestly reporting any unresolvable budget constraints).

Respond with ONLY a raw valid JSON object (no markdown fences, no prose) matching:
{
  "approvalStatus": "Approved" | "Needs revision",
  "revisionRound": ${round},
  "summary": string,
  "checks": {
    "scheduleConsistent": boolean,
    "budgetCompliant": boolean,
    "checklistComplete": boolean,
    "assumptionsRealistic": boolean
  },
  "findings": [
    {
      "id": string,
      "area": "Schedule" | "Budget" | "Logistics" | "Safety" | "Checklist",
      "severity": "High" | "Medium" | "Low",
      "risk": string,
      "whyItMatters": string,
      "suggestedFix": string,
      "resolved": boolean
    }
  ],
  "revisionInstructions": string[]
}`;

  const userPrompt = `Event Details:\n${describeEvent(
    input
  )}\n\nMastermind Assumptions:\n${JSON.stringify(
    mastermind.assumptions
  )}\n\nWorkhorse Plan (Round ${round}):\n${JSON.stringify(plan)}`;

  return { systemPrompt, userPrompt };
}
