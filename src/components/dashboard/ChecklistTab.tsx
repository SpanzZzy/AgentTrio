import { ListChecks } from "lucide-react";
import { ChecklistItem } from "@/lib/types";

interface ChecklistTabProps {
  checklist: ChecklistItem[];
  completedChecklist: number;
  checklistPct: number;
  onToggleChecklist: (itemId: string) => void;
}

const CHECKLIST_GROUPS: Array<"Before the event" | "During the event" | "After the event"> = [
  "Before the event",
  "During the event",
  "After the event",
];

export function ChecklistTab({
  checklist,
  completedChecklist,
  checklistPct,
  onToggleChecklist,
}: ChecklistTabProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5">
        <div className="flex items-center justify-between text-sm font-medium text-[var(--ink)]">
          <span className="inline-flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[var(--accent)]" />
            Preparation Progress
          </span>
          <span className="font-mono text-sm text-[var(--accent)]">
            {completedChecklist} / {checklist.length} ({checklistPct}%)
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--surface)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${checklistPct}%` }}
          />
        </div>
      </div>

      {CHECKLIST_GROUPS.map((group) => {
        const items = checklist.filter((c) => c.phase === group);
        if (items.length === 0) return null;
        return (
          <div key={group} className="space-y-3">
            <h3 className="font-mono text-xs uppercase text-[var(--accent)]">{group}</h3>
            <div className="space-y-2.5">
              {items.map((item) => (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3.5 rounded-[20px] border p-4 transition-colors ${
                    item.completed
                      ? "border-[var(--accent)]/40 bg-[var(--ground)]/60"
                      : "border-[var(--line)] bg-[var(--ground)] hover:border-[var(--accent)]/60"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => onToggleChecklist(item.id)}
                    className="mt-1 h-4 w-4 shrink-0 rounded-sm border-[var(--line-strong)] accent-[var(--accent)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-sm font-medium ${
                          item.completed ? "line-through text-[var(--muted)]" : "text-[var(--ink)]"
                        }`}
                      >
                        {item.title}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-xs ${
                            item.priority === "High"
                              ? "bg-[var(--accent)] text-[var(--on-accent)]"
                              : "border border-[var(--line)] text-[var(--muted)]"
                          }`}
                        >
                          {item.priority}
                        </span>
                        <span className="font-mono text-xs text-[var(--muted)]">
                          {item.suggestedDeadline}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>
                    <p className="mt-1 font-mono text-xs text-[var(--accent)]">
                      Assigned: {item.assignedTo}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
