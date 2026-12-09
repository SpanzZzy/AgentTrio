"use client";

const STEPS = [
  {
    num: "01",
    name: "Mastermind",
    description: "Breaks your event requirements into structured tasks and priorities.",
  },
  {
    num: "02",
    name: "Workhorse",
    description: "Turns those tasks into a schedule, budget, and actionable checklist.",
  },
  {
    num: "03",
    name: "Devil's Advocate",
    description: "Challenges the plan, catches mistakes, and requests corrections.",
  },
];

function MiniRingAccent({ activeIndex }: { activeIndex: number }) {
  const coords = [
    { cx: 18, cy: 6 },
    { cx: 28, cy: 24 },
    { cx: 8, cy: 24 },
  ];
  return (
    <svg viewBox="0 0 36 32" className="h-8 w-9" aria-hidden="true" fill="none">
      <circle cx="18" cy="17" r="10" stroke="var(--ring-subtle)" strokeWidth="1" />
      {coords.map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.cx}
          cy={pt.cy}
          r={idx === activeIndex ? 3.2 : 2.2}
          fill={idx === activeIndex ? "var(--accent)" : "var(--dot-idle)"}
        />
      ))}
    </svg>
  );
}

export function ProblemAndHowItWorks() {
  return (
    <>
      {/* 001 / The problem */}
      <section
        id="problem"
        className="no-print border-b border-[var(--line)] bg-[var(--ground)] py-20 lg:py-[120px]"
      >
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <p className="font-mono-label text-sm uppercase text-[var(--muted)]">001 / The problem</p>

          <h2 className="font-display mt-5 max-w-4xl text-3xl font-semibold leading-[1.15] text-[var(--ink)] sm:text-4xl lg:text-5xl">
            An event has a hundred moving parts. Your planning process shouldn&rsquo;t.
          </h2>

          <p className="mt-8 max-w-3xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            <span className="font-medium text-[var(--accent)]">Schedules clash.</span>{" "}
            <span className="font-medium text-[var(--accent)]">Budgets stretch.</span> Small
            details disappear. A single AI response can overlook mistakes. Agent Trio brings{" "}
            <span className="font-medium text-[var(--ink)]">
              planning, execution, and independent review
            </span>{" "}
            into one coordinated process.
          </p>
        </div>
      </section>

      {/* 002 / How it works */}
      <section
        id="how-it-works"
        className="no-print border-b border-[var(--line)] bg-[var(--ground)] py-20 lg:py-[120px]"
      >
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <p className="font-mono-label text-sm uppercase text-[var(--muted)]">002 / How it works</p>

          <div className="mt-10 grid divide-y divide-[var(--line)] border-y border-[var(--line)] md:grid-cols-3 md:divide-x md:divide-y-0">
            {STEPS.map((step, idx) => (
              <div
                key={step.num}
                className="flex flex-col justify-between py-8 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-medium text-[var(--accent)]">
                      {step.num}
                    </span>
                    <MiniRingAccent activeIndex={idx} />
                  </div>
                  <h3 className="font-display mt-6 text-xl font-semibold text-[var(--ink)]">
                    {step.num} &mdash; {step.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
