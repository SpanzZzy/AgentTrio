import { Clock } from "lucide-react";
import { ScheduleItem } from "@/lib/types";

export function ScheduleTab({ schedule }: { schedule: ScheduleItem[] }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
          Chronological Event Timeline
        </h3>
        <span className="font-mono text-xs text-[var(--muted)]">
          Zero overlaps &middot; Setup &amp; Wrap-up included
        </span>
      </div>

      <ol className="relative space-y-4 border-l border-[var(--line-strong)] pl-5">
        {schedule.map((item) => (
          <li
            key={item.id}
            className="print-break-inside-avoid relative rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5"
          >
            <span
              aria-hidden="true"
              className="absolute -left-[25px] top-6 h-2.5 w-2.5 rounded-full bg-[var(--accent)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-0.5 font-mono text-xs font-medium text-[var(--on-accent)]">
                  <Clock className="h-3.5 w-3.5" />
                  {item.startTime} – {item.endTime}
                </span>
                <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-xs text-[var(--muted)]">
                  {item.durationMinutes} min
                </span>
                <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-xs text-[var(--ink)]">
                  {item.phase}
                </span>
              </div>

              <span className="text-sm font-medium text-[var(--accent)]">
                {item.responsibleTeam}
              </span>
            </div>

            <h4 className="mt-3 text-base font-semibold text-[var(--ink)]">{item.activityName}</h4>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{item.description}</p>

            {item.requirements.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {item.requirements.map((req, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--ink)]"
                  >
                    {req}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
