"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { applyThemePreference, getStoredThemePreference, resolveTheme } from "@/lib/theme";
import { ThemePreference } from "@/lib/types";

export function LegalShell({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    queueMicrotask(() => {
      const pref = getStoredThemePreference();
      setResolvedTheme(resolveTheme(pref));
    });
  }, []);

  const toggleTheme = () => {
    const next: ThemePreference = resolvedTheme === "dark" ? "light" : "dark";
    const resolved = applyThemePreference(next);
    setResolvedTheme(resolved);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--ground)] text-[var(--ink)]">
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--nav-bg)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3 text-[var(--ink)]">
            <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden="true" fill="none">
              <circle cx="14" cy="5.5" r="2.75" fill="var(--accent)" />
              <circle cx="6.5" cy="20.5" r="2.75" fill="var(--ink)" />
              <circle cx="21.5" cy="20.5" r="2.75" fill="var(--ink)" />
              <path
                d="M12.4 8L8 18M15.6 8L20 18M9.5 20.5H18.5"
                stroke="var(--ring-stroke)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display text-base font-semibold tracking-tight">Agent Trio</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
              className="rounded-full border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)] hover:border-[var(--accent)]"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--accent)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent)]" />
              )}
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to planner
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 py-16 lg:py-24">
        <article className="mx-auto max-w-[820px] px-5 sm:px-8">
          <p className="font-mono-label text-sm uppercase text-[var(--accent)]">{eyebrow}</p>
          <h1 className="font-display mt-4 text-3xl font-semibold leading-tight text-[var(--ink)] sm:text-4xl">
            {title}
          </h1>
          <div className="mt-10 space-y-8 text-base leading-relaxed text-[var(--muted)]">
            {children}
          </div>
        </article>
      </main>

      <footer className="border-t border-[var(--line)] py-8 text-sm text-[var(--muted)]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
          <span className="font-display font-semibold text-[var(--ink)]">Agent Trio</span>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-[var(--ink)]">
              Planner
            </Link>
            <Link href="/privacy" className="hover:text-[var(--ink)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--ink)]">
              Terms of Use
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
