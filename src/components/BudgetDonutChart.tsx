"use client";

import { useState } from "react";
import { BudgetCategory } from "@/lib/types";

const PALETTE = [
  "#A65E32",
  "#D99B66",
  "#78756E",
  "#C48A5A",
  "#5D736F",
  "#9A978F",
  "#B8734B",
  "#55524C",
];

interface BudgetDonutChartProps {
  categories: BudgetCategory[];
  totalBudget: number;
  totalAllocated: number;
  currencySymbol: string;
}

export function BudgetDonutChart({
  categories,
  totalBudget,
  totalAllocated,
  currencySymbol,
}: BudgetDonutChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const base = Math.max(totalBudget, totalAllocated, 1);

  const segments = categories.reduce<
    Array<{
      cat: BudgetCategory;
      idx: number;
      color: string;
      dashArray: string;
      dashOffset: number;
      nextOffset: number;
    }>
  >((acc, cat, idx) => {
    const prevOffset = idx === 0 ? 0 : acc[idx - 1].nextOffset;
    const fraction = Math.max(0, cat.allocatedAmount) / base;
    const dashLength = fraction * circumference;
    acc.push({
      cat,
      idx,
      color: PALETTE[idx % PALETTE.length],
      dashArray: `${dashLength} ${circumference}`,
      dashOffset: -prevOffset,
      nextOffset: prevOffset + dashLength,
    });
    return acc;
  }, []);

  const activeSeg = hoveredIdx !== null ? segments[hoveredIdx] : null;

  return (
    <div className="flex flex-col items-center gap-6 rounded-[20px] border border-[var(--line)] bg-[var(--ground)] p-5 sm:flex-row sm:items-center">
      <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="h-44 w-44 -rotate-90"
          role="img"
          aria-label="Budget allocation donut chart"
        >
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="var(--donut-track)"
            strokeWidth="20"
          />
          {segments.map((seg) => (
            <circle
              key={seg.cat.id}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={hoveredIdx === seg.idx ? 24 : 20}
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
              className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setHoveredIdx(seg.idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="font-mono text-xs uppercase text-[var(--muted)]">
            {activeSeg ? activeSeg.cat.category.split(" ")[0] : "Allocated"}
          </span>
          <span className="mt-0.5 text-base font-semibold text-[var(--ink)]">
            {currencySymbol}
            {(activeSeg ? activeSeg.cat.allocatedAmount : totalAllocated).toLocaleString()}
          </span>
          <span className="font-mono text-xs text-[var(--accent)]">
            {activeSeg
              ? `${activeSeg.cat.percentage}%`
              : `${Math.round((totalAllocated / Math.max(1, totalBudget)) * 100)}%`}
          </span>
        </div>
      </div>

      <ul className="grid w-full gap-2 sm:grid-cols-2">
        {segments.map((seg) => (
          <li
            key={seg.cat.id}
            tabIndex={0}
            onMouseEnter={() => setHoveredIdx(seg.idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            onFocus={() => setHoveredIdx(seg.idx)}
            onBlur={() => setHoveredIdx(null)}
            className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
              hoveredIdx === seg.idx ? "bg-[var(--surface)]" : "hover:bg-[var(--surface)]/70"
            }`}
          >
            <span className="flex items-center gap-2.5 truncate text-[var(--ink)]">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span className="truncate">{seg.cat.category}</span>
            </span>
            <span className="shrink-0 font-mono text-sm text-[var(--muted)]">
              {seg.cat.percentage}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
