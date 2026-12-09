import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EVENT_TYPES, EventType } from "../../types";
import { auditBudget, auditSchedule, normalizeBudget, validateEventInput } from "../validators";
import { repairSequentialSchedule } from "../hybrid";
import { runAgentTrio, classifyOrchestratorError } from "../orchestrator";
import { runAgentTrioBYOK } from "../byok";
import { AIProviderError, callNvidiaChatJson, sanitizeSecrets } from "../prompts";
import { executeThreeAgentWorkflow } from "../workflow";
import { runMastermindDemo, runWorkhorseDemo, runDevilsAdvocateDemo } from "../demo";
import {
  clearAllStoredPlans,
  loadActivePlan,
  loadSavedPlans,
  persistActivePlan,
  persistSavedPlans,
} from "../../storage";
import { buildPlanMarkdown } from "../../exportPlan";
import { streamPlanFromServer } from "../../sseClient";
import { z } from "zod";

const futureDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

describe("validateEventInput", () => {
  it("accepts valid College Fest input", () => {
    const res = validateEventInput({
      eventType: "College Fest",
      eventDate: futureDate,
      totalBudget: 50000,
      currency: "INR",
      guestCount: 200,
      eventName: "Spring Fest",
    });
    assert.equal(res.ok, true);
  });

  it("rejects past date, negative budget, and zero guests", () => {
    const res = validateEventInput({
      eventType: "Workshop",
      eventDate: "2020-01-01",
      totalBudget: -100,
      currency: "INR",
      guestCount: 0,
    });
    assert.equal(res.ok, false);
  });

  it("requires customEventType when Other / Custom is selected", () => {
    const res = validateEventInput({
      eventType: "Other / Custom",
      eventDate: futureDate,
      totalBudget: 15000,
      currency: "INR",
      guestCount: 30,
    });
    assert.equal(res.ok, false);
  });
});

describe("auditSchedule", () => {
  it("detects overlapping schedule blocks and missing setup/wrap-up", () => {
    const res = auditSchedule([
      {
        id: "1",
        startTime: "10:00",
        endTime: "11:00",
        durationMinutes: 60,
        activityName: "Talk A",
        description: "Opening talk",
        responsibleTeam: "Team",
        requirements: [],
        phase: "Main Event",
      },
      {
        id: "2",
        startTime: "10:45",
        endTime: "11:30",
        durationMinutes: 45,
        activityName: "Talk B",
        description: "Overlaps Talk A",
        responsibleTeam: "Team",
        requirements: [],
        phase: "Main Event",
      },
    ]);
    assert.equal(res.consistent, false);
    assert.ok(res.issues.some((i) => i.includes("overlaps")));
    assert.ok(res.issues.some((i) => i.includes("Setup")));
    assert.ok(res.issues.some((i) => i.includes("Wrap-up")));
  });

  it("repairs overlapping schedule blocks deterministically", () => {
    const fixed = repairSequentialSchedule([
      {
        id: "1",
        startTime: "09:00",
        endTime: "10:00",
        durationMinutes: 60,
        activityName: "Setup",
        description: "Prep",
        responsibleTeam: "Ops",
        requirements: [],
        phase: "Setup",
      },
      {
        id: "2",
        startTime: "09:45",
        endTime: "10:30",
        durationMinutes: 45,
        activityName: "Session 1",
        description: "Keynote",
        responsibleTeam: "Host",
        requirements: [],
        phase: "Main Event",
      },
      {
        id: "3",
        startTime: "10:15",
        endTime: "10:45",
        durationMinutes: 30,
        activityName: "Wrap",
        description: "Cleanup",
        responsibleTeam: "Ops",
        requirements: [],
        phase: "Wrap-up",
      },
    ]);
    assert.equal(fixed[1].startTime, "10:00");
    assert.equal(fixed[1].endTime, "10:45");
    assert.equal(fixed[2].startTime, "10:45");
    assert.equal(auditSchedule(fixed).consistent, true);
  });
});

describe("auditBudget & normalizeBudget", () => {
  it("never exceeds totalBudget after normalization", () => {
    const norm = normalizeBudget(
      [
        {
          id: "c1",
          category: "Venue",
          allocatedAmount: 40000,
          estimatedCost: 40000,
          percentage: 80,
          status: "Estimated",
          notes: "Hall",
        },
        {
          id: "c2",
          category: "Food",
          allocatedAmount: 30000,
          estimatedCost: 30000,
          percentage: 60,
          status: "Estimated",
          notes: "Catering",
        },
      ],
      50000
    );
    assert.ok(norm.totalAllocated <= 50000);
    assert.equal(norm.totalAllocated + norm.remainingBudget, 50000);
  });

  it("flags insufficient per-guest budget honestly", () => {
    const audit = auditBudget(
      [
        {
          id: "c1",
          category: "Contingency Reserve",
          allocatedAmount: 5000,
          estimatedCost: 4500,
          percentage: 50,
          status: "Estimated",
          notes: "Reserve",
        },
      ],
      10000,
      1000,
      "College Fest",
      "INR"
    );
    assert.equal(audit.compliant, true);
    assert.equal(audit.insufficientBudget, true);
  });
});

describe("Fallback JSON templates & 3-agent orchestration", () => {
  const scenarios: Array<{ type: EventType; budget: number; guests: number }> = [
    { type: "College Fest", budget: 60000, guests: 200 },
    { type: "Workshop", budget: 25000, guests: 40 },
    { type: "Birthday Party", budget: 18000, guests: 25 },
    { type: "Conference", budget: 150000, guests: 120 },
    { type: "Wedding", budget: 350000, guests: 150 },
    { type: "Meetup", budget: 12000, guests: 35 },
    { type: "Other / Custom", budget: 30000, guests: 50 },
  ];

  for (const s of scenarios) {
    it(`generates verified schedule, budget, checklist & review for ${s.type}`, async () => {
      const result = await runAgentTrio(
        {
          eventType: s.type,
          customEventType: s.type === "Other / Custom" ? "Community Hackathon" : undefined,
          eventDate: futureDate,
          totalBudget: s.budget,
          currency: "INR",
          guestCount: s.guests,
        },
        { forceDemo: true }
      );
      assert.equal(result.mode, "demo");
      assert.equal(result.review.approvalStatus, "Approved");
      assert.equal(result.review.checks.scheduleConsistent, true);
      assert.equal(result.review.checks.budgetCompliant, true);
      assert.ok(result.plan.budget.totalAllocated <= s.budget);
      assert.equal(result.plan.budget.totalAllocated + result.plan.budget.remainingBudget, s.budget);
      assert.ok(result.plan.checklist.length >= 4);
      assert.ok(EVENT_TYPES.includes(s.type));
    });
  }

  it("runs Mastermind -> Workhorse -> Devil's Advocate with 2-round revision", async () => {
    const events: string[] = [];
    const result = await runAgentTrio(
      {
        eventType: "College Fest",
        eventDate: futureDate,
        totalBudget: 50000,
        currency: "INR",
        guestCount: 200,
      },
      {
        forceDemo: true,
        onEvent: (evt) => {
          if (evt.type === "agent_update") events.push(`${evt.agent}:${evt.status}`);
        },
      }
    );

    assert.equal(result.revisionRounds, 2);
    assert.ok(events.includes("Mastermind:Completed"));
    assert.ok(events.includes("DevilsAdvocate:Needs revision"));
    assert.ok(events.includes("DevilsAdvocate:Approved"));
  });
});

describe("Security & BYOK error handling", () => {
  it("redacts NVIDIA API keys from error messages", () => {
    const redacted = sanitizeSecrets("Failed with Bearer nvapi-secret1234567890 token");
    assert.equal(redacted.includes("secret1234567890"), false);
    assert.ok(redacted.includes("[REDACTED]"));

    const classified = classifyOrchestratorError(
      new AIProviderError("AUTH_ERROR", "Rejected key nvapi-abc123XYZ")
    );
    assert.equal(classified.message.includes("abc123XYZ"), false);
    assert.equal(classified.canUseDemoFallback, true);
  });

  it("handles browser CORS block cleanly in BYOK without proxying or leaking key", async () => {
    const origFetch = globalThis.fetch;
    let calledUrl = "";
    globalThis.fetch = (async (url: string | URL | Request) => {
      calledUrl = String(url);
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;

    try {
      await assert.rejects(
        () =>
          runAgentTrioBYOK(
            {
              eventType: "Workshop",
              eventDate: futureDate,
              totalBudget: 25000,
              currency: "INR",
              guestCount: 40,
            },
            { apiKey: "nvapi-private-browser-test-key" }
          ),
        (err: unknown) => {
          assert.ok(err instanceof AIProviderError);
          assert.equal(err.code, "CORS_BLOCKED");
          assert.equal(err.message.includes("private-browser-test-key"), false);
          return true;
        }
      );
      assert.equal(calledUrl, "https://integrate.api.nvidia.com/v1/chat/completions");
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("caps revision rounds at 2 even if Devil's Advocate keeps requesting revision", async () => {
    let workhorseCalls = 0;
    const input = {
      eventType: "Workshop" as const,
      eventDate: futureDate,
      totalBudget: 25000,
      currency: "INR" as const,
      guestCount: 30,
    };
    const mm = runMastermindDemo(input);
    const result = await executeThreeAgentWorkflow(input, {
      mode: "demo",
      runMastermind: async () => mm,
      runWorkhorse: async (evt, m, rev) => {
        workhorseCalls += 1;
        return runWorkhorseDemo(evt, m, rev?.round ?? 1, rev?.instructions ?? []);
      },
      runDevilsAdvocate: async (evt, m, plan, round) => ({
        ...runDevilsAdvocateDemo(evt, plan, round),
        approvalStatus: "Needs revision",
        revisionInstructions: ["Keep revising"],
      }),
    });
    assert.equal(result.revisionRounds, 2);
    assert.equal(workhorseCalls, 2);
    assert.equal(result.review.approvalStatus, "Approved");
  });

  it("recovers from trailing-comma JSON and throws AUTH_ERROR on 401 without leaking key", async () => {
    const origFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: '{"ok": true, "items": [1, 2,],}' } }],
          }),
          { status: 200 }
        )) as typeof fetch;

      const parsed = await callNvidiaChatJson({
        apiKey: "nvapi-test-1234567890",
        model: "nvidia/nemotron-3.5-lightning-30b-a3b",
        systemPrompt: "sys",
        userPrompt: "usr",
        schema: z.object({ ok: z.boolean(), items: z.array(z.number()) }),
      });
      assert.equal(parsed.ok, true);
      assert.deepEqual(parsed.items, [1, 2]);

      globalThis.fetch = (async () =>
        new Response("Invalid key nvapi-test-1234567890", { status: 401 })) as typeof fetch;

      await assert.rejects(
        () =>
          callNvidiaChatJson({
            apiKey: "nvapi-test-1234567890",
            model: "nvidia/nemotron-3.5-lightning-30b-a3b",
            systemPrompt: "sys",
            userPrompt: "usr",
            schema: z.object({ ok: z.boolean() }),
          }),
        (err: unknown) => {
          assert.ok(err instanceof AIProviderError);
          assert.equal(err.code, "AUTH_ERROR");
          assert.equal(err.message.includes("1234567890"), false);
          return true;
        }
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});

describe("Saved plans localStorage helpers", () => {
  it("persists, loads, handles corrupted JSON, and clears plans", () => {
    const store = new Map<string, string>();
    const origWindow = (globalThis as Record<string, unknown>).window;
    const origStorage = (globalThis as Record<string, unknown>).localStorage;

    (globalThis as Record<string, unknown>).window = {};
    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    };

    try {
      const sample = {
        id: "plan-1",
        mode: "demo" as const,
        createdAt: new Date().toISOString(),
        input: {
          eventType: "Meetup" as const,
          eventDate: futureDate,
          totalBudget: 12000,
          currency: "INR" as const,
          guestCount: 30,
        },
        mastermind: runMastermindDemo({
          eventType: "Meetup",
          eventDate: futureDate,
          totalBudget: 12000,
          currency: "INR",
          guestCount: 30,
        }),
        plan: runWorkhorseDemo(
          {
            eventType: "Meetup",
            eventDate: futureDate,
            totalBudget: 12000,
            currency: "INR",
            guestCount: 30,
          },
          runMastermindDemo({
            eventType: "Meetup",
            eventDate: futureDate,
            totalBudget: 12000,
            currency: "INR",
            guestCount: 30,
          }),
          2
        ),
        review: {
          approvalStatus: "Approved" as const,
          revisionRound: 2,
          summary: "Approved",
          checks: {
            scheduleConsistent: true,
            budgetCompliant: true,
            checklistComplete: true,
            assumptionsRealistic: true,
          },
          findings: [],
          revisionInstructions: [],
        },
        revisionRounds: 2,
        issuesIdentified: 0,
        issuesResolved: 0,
        timeline: [],
      };

      persistSavedPlans([sample]);
      persistActivePlan(sample);
      assert.equal(loadSavedPlans().length, 1);
      assert.equal(loadActivePlan()?.id, "plan-1");

      store.set("agent-trio-saved-plans-v1", "{bad-json");
      assert.deepEqual(loadSavedPlans(), []);

      clearAllStoredPlans();
      assert.equal(loadActivePlan(), null);
    } finally {
      (globalThis as Record<string, unknown>).window = origWindow;
      (globalThis as Record<string, unknown>).localStorage = origStorage;
    }
  });
});

describe("Markdown export (buildPlanMarkdown)", () => {
  it("formats schedule, budget, checklist completion, and review findings", async () => {
    const plan = await runAgentTrio(
      {
        eventType: "Workshop",
        eventDate: futureDate,
        totalBudget: 25000,
        currency: "INR",
        guestCount: 40,
        eventName: "AI Design Sprint",
      },
      { forceDemo: true }
    );
    plan.plan.checklist[0].completed = true;
    const md = buildPlanMarkdown(plan);

    assert.ok(md.includes("# AI Design Sprint"));
    assert.ok(md.includes("## Schedule"));
    assert.ok(md.includes("## Budget Breakdown"));
    assert.ok(md.includes(`## Preparation Checklist (1/${plan.plan.checklist.length})`));
    assert.ok(md.includes("[x]"));
    assert.ok(md.includes("## Risk Review (Devil's Advocate)"));
  });
});

describe("SSE client streaming (streamPlanFromServer)", () => {
  it("parses split SSE chunks and flushes trailing buffer on completion", async () => {
    const demoPlan = await runAgentTrio(
      {
        eventType: "Meetup",
        eventDate: futureDate,
        totalBudget: 15000,
        currency: "INR",
        guestCount: 35,
      },
      { forceDemo: true }
    );

    const origFetch = globalThis.fetch;
    const encoder = new TextEncoder();
    const part1 =
      'data: {"type":"agent_update","agent":"mastermind","status":"Analysing","message":"Planning"}\n\ndata: {"type":"comp';
    const part2 = `lete","data":${JSON.stringify(demoPlan)}}`; // intentionally no trailing \n\n to test buffer flush

    globalThis.fetch = (async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode(part1));
            controller.enqueue(encoder.encode(part2));
            controller.close();
          },
        }),
        { status: 200, headers: { "Content-Type": "text/event-stream" } }
      )) as typeof fetch;

    try {
      const updates: string[] = [];
      let completedId = "";
      let streamError = "";

      await streamPlanFromServer(
        demoPlan.input,
        { forceDemo: true, signal: new AbortController().signal },
        {
          onAgentUpdate: (ev) => updates.push(`${ev.agent}:${ev.status}`),
          onComplete: (data) => {
            completedId = data.id;
          },
          onError: (err) => {
            streamError = err.code;
          },
        }
      );

      assert.deepEqual(updates, ["mastermind:Analysing"]);
      assert.equal(completedId, demoPlan.id);
      assert.equal(streamError, "");
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("reports STREAM_INTERRUPTED when the SSE stream closes before terminal event", async () => {
    const demoInput = {
      eventType: "Meetup" as const,
      eventDate: futureDate,
      totalBudget: 15000,
      currency: "INR" as const,
      guestCount: 35,
    };

    const origFetch = globalThis.fetch;
    const encoder = new TextEncoder();

    globalThis.fetch = (async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(
              encoder.encode(
                'data: {"type":"agent_update","agent":"workhorse","status":"Executing","message":"Running"}\n\n'
              )
            );
            controller.close();
          },
        }),
        { status: 200, headers: { "Content-Type": "text/event-stream" } }
      )) as typeof fetch;

    try {
      let errorCode = "";
      let canFallback = false;

      await streamPlanFromServer(
        demoInput,
        { forceDemo: true, signal: new AbortController().signal },
        {
          onAgentUpdate: () => {},
          onComplete: () => {
            assert.fail("Should not call onComplete on truncated stream");
          },
          onError: (err) => {
            errorCode = err.code;
            canFallback = err.canUseDemoFallback;
          },
        }
      );

      assert.equal(errorCode, "STREAM_INTERRUPTED");
      assert.equal(canFallback, true);
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
