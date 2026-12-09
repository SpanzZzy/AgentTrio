"use client";

import { useEffect, useState } from "react";
import { KeyRound, Menu, Moon, Settings, Sun, X } from "lucide-react";

interface NavbarProps {
  savedCount: number;
  appAiConfigured: boolean | null;
  byokActive: boolean;
  resolvedTheme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenByok: () => void;
  onOpenSettings: () => void;
}

export function Navbar({
  savedCount,
  appAiConfigured,
  byokActive,
  resolvedTheme,
  onToggleTheme,
  onOpenByok,
  onOpenSettings,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navLinks = [
    { label: "Product", href: "#problem" },
    { label: "How it works", href: "#how-it-works" },
    {
      label: savedCount > 0 ? `Your plans (${savedCount})` : "Your plans",
      href: "#saved-plans",
    },
  ];

  const modeLabel = byokActive
    ? "USING YOUR NVIDIA KEY"
    : appAiConfigured
    ? "NVIDIA AI"
    : "Demo Mode";

  return (
    <header
      className={`no-print sticky top-0 z-40 bg-[var(--nav-bg)] backdrop-blur-sm transition-colors ${
        scrolled ? "border-b border-[var(--line)]" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <a href="#" className="flex items-center gap-3 text-[var(--ink)] rounded-sm">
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
            <span className="font-display text-base font-semibold tracking-tight text-[var(--ink)]">
              Agent Trio
            </span>
          </a>

          {appAiConfigured !== null && (
            <span
              className={`hidden lg:inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-xs ${
                byokActive
                  ? "border-[var(--accent)] bg-[var(--surface)] text-[var(--accent)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  byokActive || appAiConfigured ? "bg-[var(--accent)]" : "bg-[var(--muted)]"
                }`}
              />
              {modeLabel}
            </span>
          )}
        </div>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-5 lg:gap-7">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
            >
              {link.label}
            </a>
          ))}

          <button
            type="button"
            onClick={onOpenByok}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
              byokActive
                ? "border-[var(--accent)] text-[var(--accent)]"
                : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{byokActive ? "Your API key" : "Use your own API key"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
            className="rounded-full border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent)]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings"
            className="rounded-full border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
          >
            <Settings className="h-4 w-4" />
          </button>

          <a
            href="#planner"
            className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--on-accent)] transition-opacity hover:opacity-90"
          >
            Create a plan
          </a>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
            className="rounded-full border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)]"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent)]" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="rounded-full border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)]"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-[var(--line)] p-2 text-[var(--ink)] hover:bg-[var(--surface)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="md:hidden border-t border-[var(--line)] bg-[var(--surface)] px-5 py-5">
          <div className="flex flex-col gap-3.5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenByok();
              }}
              className="flex items-center gap-2 py-1 text-left text-sm font-medium text-[var(--ink)] hover:text-[var(--accent)]"
            >
              <KeyRound className="h-4 w-4 text-[var(--accent)]" />
              <span>{byokActive ? "USING YOUR NVIDIA KEY" : "Use your own API key"}</span>
            </button>
            <a
              href="#planner"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--on-accent)]"
            >
              Create a plan
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
