"use client";

import { ArrowRight } from "lucide-react";
import { AgentName } from "@/lib/types";
import { AgentCardState } from "./AgentExecutionPanel";
import { CollaborationRing } from "./CollaborationRing";

interface HeroProps {
  agents: Record<AgentName, AgentCardState>;
  isRunning: boolean;
  centerLabel?: {
    title: string;
    budget: string;
    guests: string;
  };
}

export function Hero({ agents, isRunning, centerLabel }: HeroProps) {
  return (
    <section className="no-print border-b border-[var(--line)] bg-[var(--ground)]">
      <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-[120px]">
        <div className="lg:col-span-7">
          <p className="font-mono-label inline-flex items-center gap-2 text-xs uppercase text-[var(--accent)]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            THREE AGENTS &middot; ONE VERIFIED PLAN
          </p>

          <h1 className="font-display mt-6 text-4xl font-semibold leading-[1.08] text-[var(--ink)] sm:text-5xl lg:text-[3.5rem]">
            Three minds. One plan. Nothing overlooked.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Planning an event shouldn&rsquo;t mean managing a hundred little things. Let three AI
            agents work together to organise, execute, and review your event.
          </p>

          <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <a
              href="#planner"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-medium text-[var(--on-accent)] transition-opacity hover:opacity-90"
            >
              <span>Create an event</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-full border border-[var(--line-strong)] px-7 py-3.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              See how it works
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <CollaborationRing agents={agents} isRunning={isRunning} centerLabel={centerLabel} />
        </div>
      </div>
    </section>
  );
}
