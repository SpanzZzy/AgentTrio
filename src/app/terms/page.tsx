import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = {
  title: "Terms of Use — Agent Trio",
  description: "Terms and limitations for using the Agent Trio AI Event Planner.",
};

export default function TermsPage() {
  return (
    <LegalShell eyebrow="Legal · Terms" title="Terms of Use">
      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">1. Appropriate use</h2>
        <p className="text-sm sm:text-base">
          Agent Trio is provided as an event-planning tool to help organise schedules, budget
          allocations, preparation checklists, and risk reviews. You agree not to misuse the
          service, attempt to bypass rate limits, or submit unlawful or harmful content.
        </p>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">2. AI-generated content &amp; user responsibility</h2>
        <p className="text-sm sm:text-base">
          Outputs from Mastermind, Workhorse, and Devil&rsquo;s Advocate (whether generated via
          NVIDIA AI or local Demo Mode templates) are planning aids and estimates. They do not
          guarantee real-world pricing, vendor availability, venue capacity, permits, or safety
          compliance. You remain solely responsible for reviewing and verifying every detail before
          executing an event.
        </p>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">3. Third-party API availability</h2>
        <p className="text-sm sm:text-base">
          Live AI generation relies on NVIDIA&rsquo;s hosted API and, for personal BYOK usage, your
          browser&rsquo;s direct connection to NVIDIA and NVIDIA&rsquo;s CORS and quota policies.
          Service interruptions, timeouts, rate limits, or CORS restrictions may prevent live AI
          requests from completing; Demo Mode remains available as a local fallback.
        </p>
      </section>

      <section className="space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">4. Disclaimer &amp; limitation of liability</h2>
        <p className="text-sm sm:text-base">
          Agent Trio is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis
          without warranties of any kind, express or implied. To the fullest extent permitted by law,
          the authors and operators are not liable for any event disruptions, budget overruns, vendor
          disputes, or losses arising from reliance on generated plans.
        </p>
      </section>
    </LegalShell>
  );
}
