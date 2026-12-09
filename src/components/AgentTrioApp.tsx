"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { runAgentTrioBYOK } from "@/lib/agents/byok";
import { DEFAULT_BYOK_MODEL, sanitizeSecrets } from "@/lib/agents/prompts";
import {
  applyThemePreference,
  getStoredThemePreference,
  resolveTheme,
} from "@/lib/theme";
import {
  AgentName,
  CURRENCIES,
  EventInput,
  OrchestratorStreamEvent,
  PlanResponse,
  ProviderPreference,
  ThemePreference,
} from "@/lib/types";
import { AgentCardState, AgentExecutionPanel } from "./AgentExecutionPanel";
import { ByokModal } from "./ByokModal";
import { EventPlanDashboard } from "./EventPlanDashboard";
import { EventPlannerForm } from "./EventPlannerForm";
import { Hero } from "./Hero";
import { Navbar } from "./Navbar";
import { ProblemAndHowItWorks } from "./ProblemAndHowItWorks";
import { SavedPlansSection } from "./SavedPlansSection";
import { SettingsModal } from "./SettingsModal";

const ACTIVE_PLAN_KEY = "agent-trio-active-plan-v1";
const SAVED_PLANS_KEY = "agent-trio-saved-plans-v1";

const INITIAL_AGENTS: Record<AgentName, AgentCardState> = {
  Mastermind: {
    status: "Waiting",
    message: "Ready to analyse your event goals, guest scale, and budget constraints.",
  },
  Workhorse: {
    status: "Waiting",
    message: "Waiting for Mastermind's task breakdown to build schedule, budget & checklist.",
  },
  DevilsAdvocate: {
    status: "Waiting",
    message: "Standing by to audit timings, budget math, and missing logistics.",
  },
};

export function AgentTrioApp() {
  const [appAiConfigured, setAppAiConfigured] = useState<boolean | null>(null);
  const [themePref, setThemePref] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");

  // Strict memory-only BYOK state: never stored in localStorage/sessionStorage/cookies
  const [byokKey, setByokKey] = useState<string | null>(null);
  const [byokModel, setByokModel] = useState<string>(DEFAULT_BYOK_MODEL);
  const [providerPref, setProviderPref] = useState<ProviderPreference>("auto");

  const [byokOpen, setByokOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [agents, setAgents] = useState<Record<AgentName, AgentCardState>>(INITIAL_AGENTS);
  const [activePlan, setActivePlan] = useState<PlanResponse | null>(null);
  const [savedPlans, setSavedPlans] = useState<PlanResponse[]>([]);
  const [serverError, setServerError] = useState<{
    message: string;
    code?: string;
    canUseDemoFallback?: boolean;
  } | null>(null);

  const executionRef = useRef<HTMLDivElement | null>(null);

  // Hydrate theme + saved plans + server status on mount
  useEffect(() => {
    queueMicrotask(() => {
      const storedTheme = getStoredThemePreference();
      setThemePref(storedTheme);
      setResolvedTheme(resolveTheme(storedTheme));

      try {
        const savedRaw = localStorage.getItem(SAVED_PLANS_KEY);
        if (savedRaw) {
          const parsed = JSON.parse(savedRaw) as PlanResponse[];
          if (Array.isArray(parsed)) setSavedPlans(parsed);
        }
        const activeRaw = localStorage.getItem(ACTIVE_PLAN_KEY);
        if (activeRaw) {
          const parsedActive = JSON.parse(activeRaw) as PlanResponse;
          if (parsedActive?.id) {
            setActivePlan(parsedActive);
            setElapsedMs(parsedActive.elapsedMs ?? 0);
            setAgents({
              Mastermind: {
                status: "Completed",
                message: "Task breakdown and assumptions completed.",
              },
              Workhorse: {
                status: "Completed",
                message: "Schedule, budget, and checklist generated.",
              },
              DevilsAdvocate: {
                status: "Approved",
                message: parsedActive.review.summary,
                round: parsedActive.revisionRounds,
              },
            });
          }
        }
      } catch {
        // Ignore corrupted localStorage
      }
    });

    fetch("/api/plan")
      .then((r) => r.json())
      .then((data: { aiConfigured?: boolean }) => {
        setAppAiConfigured(Boolean(data.aiConfigured));
      })
      .catch(() => setAppAiConfigured(false));
  }, []);

  // Follow system theme changes when preference is "system"
  useEffect(() => {
    if (typeof window === "undefined" || themePref !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const handler = () => setResolvedTheme(applyThemePreference("system"));
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [themePref]);

  // Live elapsed-time counter while agents execute
  useEffect(() => {
    if (!isRunning) return;
    const started = Date.now();
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - started);
    }, 100);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const handleChangeTheme = (nextPref: ThemePreference) => {
    setThemePref(nextPref);
    setResolvedTheme(applyThemePreference(nextPref));
  };

  const handleToggleTheme = () => {
    const next: ThemePreference = resolvedTheme === "dark" ? "light" : "dark";
    handleChangeTheme(next);
  };

  const updateActivePlan = (updater: (prev: PlanResponse) => PlanResponse) => {
    setActivePlan((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      try {
        localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      setSavedPlans((prevSaved) => {
        const idx = prevSaved.findIndex((p) => p.id === next.id);
        if (idx === -1) return prevSaved;
        const copy = [...prevSaved];
        copy[idx] = next;
        try {
          localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(copy));
        } catch {
          // Ignore
        }
        return copy;
      });
      return next;
    });
  };

  const byokActive = Boolean(byokKey && (providerPref === "byok" || providerPref === "auto"));

  const handleGenerate = async (input: EventInput, options?: { forceDemo?: boolean }) => {
    setIsRunning(true);
    setElapsedMs(0);
    setServerError(null);
    setAgents({
      Mastermind: { status: "Analysing", message: "Starting strategic analysis..." },
      Workhorse: { status: "Waiting", message: "Waiting for Mastermind's task breakdown..." },
      DevilsAdvocate: { status: "Waiting", message: "Standing by to audit Workhorse's draft..." },
    });

    setTimeout(() => {
      executionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);

    const useDemo = Boolean(options?.forceDemo) || providerPref === "demo";
    const useByok = !useDemo && byokActive && Boolean(byokKey);

    // 1. Browser-only BYOK execution (key never sent to Agent Trio backend)
    if (useByok && byokKey) {
      try {
        const result = await runAgentTrioBYOK(input, {
          apiKey: byokKey,
          model: byokModel,
          onEvent: (event) => {
            if (event.type === "agent_update") {
              setAgents((prev) => ({
                ...prev,
                [event.agent]: {
                  status: event.status,
                  message: event.message,
                  round: event.round,
                },
              }));
            }
          },
        });
        setActivePlan(result);
        setElapsedMs(result.elapsedMs ?? 0);
        setSavedPlans((prev) => {
          const next = [result, ...prev.filter((p) => p.id !== result.id)].slice(0, 12);
          try {
            localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(next));
          } catch {
            // Ignore
          }
          return next;
        });
        try {
          localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(result));
        } catch {
          // Ignore
        }
      } catch (err: unknown) {
        const code =
          err && typeof err === "object" && "code" in err
            ? String((err as { code: unknown }).code)
            : "BYOK_ERROR";
        const message = sanitizeSecrets(
          err instanceof Error ? err.message : "Failed to call NVIDIA API directly from browser."
        );
        setServerError({
          message,
          code,
          canUseDemoFallback: true,
        });
      } finally {
        setIsRunning(false);
      }
      return;
    }

    // 2. Server-side App-Managed NVIDIA AI or Demo Mode
    try {
      const res = await fetch("/api/plan?stream=true", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          ...input,
          forceDemo: useDemo,
        }),
      });

      if (!res.ok || !res.body) {
        const errJson = await res.json().catch(() => ({}));
        setServerError({
          message: errJson.error || `Request failed (${res.status}).`,
          code: errJson.code,
          canUseDemoFallback: errJson.canUseDemoFallback ?? true,
        });
        setIsRunning(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedTerminalEvent = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";

        for (const chunk of chunks) {
          const dataLine = chunk.split("\n").find((line) => line.startsWith("data: "));
          if (!dataLine) continue;

          const event = JSON.parse(dataLine.slice(6)) as OrchestratorStreamEvent;
          if (event.type === "agent_update") {
            setAgents((prev) => ({
              ...prev,
              [event.agent]: {
                status: event.status,
                message: event.message,
                round: event.round,
              },
            }));
          } else if (event.type === "complete") {
            receivedTerminalEvent = true;
            setActivePlan(event.data);
            setElapsedMs(event.data.elapsedMs ?? 0);
            setSavedPlans((prev) => {
              const next = [event.data, ...prev.filter((p) => p.id !== event.data.id)].slice(0, 12);
              try {
                localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(next));
              } catch {
                // Ignore
              }
              return next;
            });
            try {
              localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(event.data));
            } catch {
              // Ignore
            }
          } else if (event.type === "error") {
            receivedTerminalEvent = true;
            setServerError({
              message: event.error,
              code: event.code,
              canUseDemoFallback: event.canUseDemoFallback,
            });
          }
        }
      }

      if (!receivedTerminalEvent) {
        setServerError({
          message:
            "The AI stream ended before completing (the server may have timed out). Retry or use Demo Mode.",
          code: "STREAM_INTERRUPTED",
          canUseDemoFallback: true,
        });
      }
    } catch {
      setServerError({
        message: "Network error while communicating with Agent Trio server.",
        code: "NETWORK_ERROR",
        canUseDemoFallback: true,
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSavePlan = () => {
    if (!activePlan) return;
    setSavedPlans((prev) => {
      const exists = prev.some((p) => p.id === activePlan.id);
      const next = exists
        ? prev.map((p) => (p.id === activePlan.id ? activePlan : p))
        : [activePlan, ...prev];
      try {
        localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleLoadPlan = (plan: PlanResponse) => {
    setActivePlan(plan);
    setElapsedMs(plan.elapsedMs ?? 0);
    setServerError(null);
    setAgents({
      Mastermind: { status: "Completed", message: "Task breakdown and assumptions completed." },
      Workhorse: { status: "Completed", message: "Schedule, budget, and checklist generated." },
      DevilsAdvocate: {
        status: "Approved",
        message: plan.review.summary,
        round: plan.revisionRounds,
      },
    });
    try {
      localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(plan));
    } catch {
      // Ignore
    }
    executionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeletePlan = (planId: string) => {
    setSavedPlans((prev) => {
      const next = prev.filter((p) => p.id !== planId);
      try {
        localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleClearAllSavedData = () => {
    setSavedPlans([]);
    setActivePlan(null);
    setAgents(INITIAL_AGENTS);
    setElapsedMs(0);
    try {
      localStorage.removeItem(SAVED_PLANS_KEY);
      localStorage.removeItem(ACTIVE_PLAN_KEY);
    } catch {
      // Ignore
    }
  };

  const isSaved = Boolean(activePlan && savedPlans.some((p) => p.id === activePlan.id));

  const ringCenter = activePlan
    ? {
        title: (
          activePlan.input.eventName ||
          (activePlan.input.eventType === "Other / Custom" && activePlan.input.customEventType
            ? activePlan.input.customEventType
            : activePlan.input.eventType)
        ).toUpperCase(),
        budget: `${CURRENCIES[activePlan.input.currency].symbol}${activePlan.input.totalBudget.toLocaleString()} BUDGET`,
        guests: `${activePlan.input.guestCount} GUESTS`,
      }
    : undefined;

  const activeModeLabel =
    providerPref === "demo"
      ? "Demo Mode selected — deterministic local templates with zero external calls."
      : byokActive
      ? `USING YOUR NVIDIA KEY (${byokModel}) — direct browser session only.`
      : appAiConfigured
      ? "Application-managed NVIDIA AI active — processed via Agent Trio server."
      : "Demo Mode active (no server NVIDIA_API_KEY configured) — deterministic local planner.";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--ground)] text-[var(--ink)]">
      <Navbar
        savedCount={savedPlans.length}
        appAiConfigured={appAiConfigured}
        byokActive={byokActive}
        resolvedTheme={resolvedTheme}
        onToggleTheme={handleToggleTheme}
        onOpenByok={() => setByokOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main id="main-content" className="flex-1">
        <Hero agents={agents} isRunning={isRunning} centerLabel={ringCenter} />

        <ProblemAndHowItWorks />

        {/* 003 / Your event + 004 / The process + 005 / Your plan */}
        <section
          id="planner"
          className="border-b border-[var(--line)] bg-[var(--ground)] py-20 lg:py-[120px]"
        >
          <div className="mx-auto max-w-[1240px] space-y-12 px-5 sm:px-8">
            <div className="no-print">
              <EventPlannerForm
                isRunning={isRunning}
                activeModeLabel={activeModeLabel}
                byokActive={byokActive}
                appAiConfigured={appAiConfigured}
                serverError={serverError}
                onOpenByok={() => setByokOpen(true)}
                onSwitchToAppMode={() => {
                  setByokKey(null);
                  setProviderPref("app");
                  setServerError(null);
                }}
                onSubmit={handleGenerate}
              />
            </div>

            <div ref={executionRef} className="scroll-mt-24 space-y-12">
              {(isRunning || activePlan) && (
                <AgentExecutionPanel
                  agents={agents}
                  isRunning={isRunning}
                  isComplete={Boolean(activePlan) && !isRunning}
                  elapsedMs={elapsedMs}
                  mode={activePlan?.mode}
                  issuesIdentified={activePlan?.issuesIdentified}
                  issuesResolved={activePlan?.issuesResolved}
                  revisionRounds={activePlan?.revisionRounds}
                />
              )}

              {activePlan && !isRunning && (
                <EventPlanDashboard
                  planData={activePlan}
                  isSaved={isSaved}
                  isRegenerating={isRunning}
                  onToggleChecklist={(itemId) =>
                    updateActivePlan((prev) => ({
                      ...prev,
                      plan: {
                        ...prev.plan,
                        checklist: prev.plan.checklist.map((item) =>
                          item.id === itemId ? { ...item, completed: !item.completed } : item
                        ),
                      },
                    }))
                  }
                  onToggleBudgetStatus={(categoryId) =>
                    updateActivePlan((prev) => ({
                      ...prev,
                      plan: {
                        ...prev.plan,
                        budget: {
                          ...prev.plan.budget,
                          categories: prev.plan.budget.categories.map((c) =>
                            c.id === categoryId
                              ? {
                                  ...c,
                                  status: c.status === "Confirmed" ? "Estimated" : "Confirmed",
                                }
                              : c
                          ),
                        },
                      },
                    }))
                  }
                  onUpdateTitle={(newTitle) =>
                    updateActivePlan((prev) => ({
                      ...prev,
                      input: { ...prev.input, eventName: newTitle },
                    }))
                  }
                  onSavePlan={handleSavePlan}
                  onRegenerate={() => handleGenerate(activePlan.input)}
                />
              )}
            </div>
          </div>
        </section>

        <SavedPlansSection
          savedPlans={savedPlans}
          activePlanId={activePlan?.id}
          onLoadPlan={handleLoadPlan}
          onDeletePlan={handleDeletePlan}
        />

        {/* Final CTA: Restrained accent inset panel */}
        <section className="no-print bg-[var(--ground)] py-20 lg:py-[120px]">
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="flex flex-col items-start justify-between gap-8 rounded-[20px] bg-[var(--accent)] p-8 text-[var(--on-accent)] sm:p-14 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  Less worrying. More celebrating.
                </h2>
                <p className="mt-3 text-base text-[var(--cta-sub)] sm:text-lg">
                  Let your three agents handle the details while you focus on the event.
                </p>
              </div>
              <a
                href="#planner"
                className="shrink-0 rounded-full bg-[var(--ground)] px-7 py-3.5 font-mono text-sm font-medium text-[var(--ink)] transition-opacity hover:opacity-90"
              >
                PLAN YOUR EVENT
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="no-print border-t border-[var(--line)] bg-[var(--ground)] py-10 text-sm text-[var(--muted)]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <span className="font-display text-base font-semibold text-[var(--ink)]">
              Agent Trio
            </span>
            <nav aria-label="Footer" className="flex flex-wrap gap-6">
              <a href="#problem" className="hover:text-[var(--ink)]">
                Product
              </a>
              <a href="#how-it-works" className="hover:text-[var(--ink)]">
                How it works
              </a>
              <a href="#planner" className="hover:text-[var(--ink)]">
                Create an event
              </a>
              <Link href="/privacy" className="hover:text-[var(--ink)]">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-[var(--ink)]">
                Terms of Use
              </Link>
            </nav>
          </div>
          <div className="flex flex-col items-start justify-between gap-2 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center">
            <p>
              Privacy: App-managed AI sends prompts through our server to NVIDIA; personal BYOK
              keys stay in browser memory only and never hit our server.
            </p>
            <p className="shrink-0">&copy; 2026 Agent Trio.</p>
          </div>
        </div>
      </footer>

      <ByokModal
        open={byokOpen}
        hasActiveKey={Boolean(byokKey)}
        currentModel={byokModel}
        onConnect={(key, model) => {
          setByokKey(key);
          setByokModel(model);
          setProviderPref("byok");
          setServerError(null);
          setByokOpen(false);
        }}
        onClear={() => {
          setByokKey(null);
          if (providerPref === "byok") setProviderPref("auto");
        }}
        onClose={() => setByokOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        themePref={themePref}
        providerPref={providerPref}
        appAiConfigured={appAiConfigured}
        byokActive={byokActive}
        savedCount={savedPlans.length}
        onChangeTheme={handleChangeTheme}
        onChangeProvider={(pref) => setProviderPref(pref)}
        onOpenByok={() => setByokOpen(true)}
        onClearByok={() => {
          setByokKey(null);
          if (providerPref === "byok") setProviderPref("auto");
        }}
        onClearSavedData={handleClearAllSavedData}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
