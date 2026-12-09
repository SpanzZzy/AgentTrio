import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = {
  title: "Privacy Policy — Agent Trio",
  description: "How Agent Trio handles API keys, event details, local storage, and third-party AI requests.",
};

export default function PrivacyPage() {
  return (
    <LegalShell eyebrow="Legal · Privacy" title="Privacy Policy">
      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">1. API key handling</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm sm:text-base">
          <li>
            <strong className="text-[var(--ink)]">Application-managed keys:</strong> When configured
            by the site operator via server environment variables, the NVIDIA API key remains strictly
            on the server and is never sent to the browser.
          </li>
          <li>
            <strong className="text-[var(--ink)]">Personal BYOK keys:</strong> When you connect your
            own NVIDIA API key, it is held in browser memory only for the active page session. It is
            sent directly from your browser to NVIDIA&rsquo;s API and is never transmitted to the
            Agent Trio backend.
          </li>
          <li>
            <strong className="text-[var(--ink)]">No persistence of personal keys:</strong>{" "}
            Personal BYOK keys are not stored in localStorage, sessionStorage, IndexedDB, cookies,
            or any database. Refreshing or closing the page clears your personal key.
          </li>
        </ul>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">2. Event information</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm sm:text-base">
          <li>
            In <strong className="text-[var(--ink)]">application-managed AI mode</strong>, the event
            details you submit (event type, date, budget, guest count, and optional notes) are sent
            through the Agent Trio backend to NVIDIA&rsquo;s hosted API to generate your plan.
          </li>
          <li>
            In <strong className="text-[var(--ink)]">BYOK mode</strong>, event details are sent
            directly from your browser to NVIDIA&rsquo;s API.
          </li>
          <li>
            In <strong className="text-[var(--ink)]">Demo Mode</strong>, plans are generated locally
            from deterministic templates with no external AI API requests.
          </li>
          <li>
            When AI modes are used, NVIDIA receives the prompts and event information needed to
            produce completions. Agent Trio cannot promise that NVIDIA does not retain or process
            submitted prompts under its own policies.
          </li>
        </ul>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">3. Local browser storage</h2>
        <p className="text-sm sm:text-base">
          Your theme preference, active event plan, saved plans, and checklist progress are stored in
          plain text inside your browser&rsquo;s <code className="font-mono text-[var(--ink)]">localStorage</code>{" "}
          so your progress persists across refreshes. Locally stored data is not encrypted. You can
          delete individual saved plans in the Saved Workspace section or clear all locally stored
          data at any time in Settings.
        </p>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">4. Application data &amp; tracking</h2>
        <p className="text-sm sm:text-base">
          Agent Trio has no user accounts, no database, and no advertising or behavioural analytics
          trackers. Server-side request handlers process incoming requests transiently and are
          written not to log submitted event bodies or API keys.
        </p>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">5. Third-party AI provider</h2>
        <p className="text-sm sm:text-base">
          AI features use NVIDIA&rsquo;s hosted API (<code className="font-mono text-[var(--ink)]">integrate.api.nvidia.com</code>).
          NVIDIA&rsquo;s own privacy policy and data-handling terms govern requests processed by
          NVIDIA:{" "}
          <a
            href="https://www.nvidia.com/en-us/about-nvidia/privacy-policy/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            NVIDIA Privacy Policy
          </a>
          .
        </p>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">6. AI limitations</h2>
        <p className="text-sm sm:text-base">
          Generated schedules, budgets, checklists, and risk findings are automated estimates. You
          should verify vendor quotes, venue availability, safety requirements, and total costs
          before making financial commitments.
        </p>
      </section>
    </LegalShell>
  );
}
