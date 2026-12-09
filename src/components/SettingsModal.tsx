"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Settings, Trash2, X } from "lucide-react";
import { ProviderPreference, ThemePreference } from "@/lib/types";

interface SettingsModalProps {
  open: boolean;
  themePref: ThemePreference;
  providerPref: ProviderPreference;
  appAiConfigured: boolean | null;
  byokActive: boolean;
  savedCount: number;
  onChangeTheme: (pref: ThemePreference) => void;
  onChangeProvider: (pref: ProviderPreference) => void;
  onOpenByok: () => void;
  onClearByok: () => void;
  onClearSavedData: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  themePref,
  providerPref,
  appAiConfigured,
  byokActive,
  savedCount,
  onChangeTheme,
  onChangeProvider,
  onOpenByok,
  onClearByok,
  onClearSavedData,
  onClose,
}: SettingsModalProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    queueMicrotask(() => {
      setConfirmClear(false);
      closeBtnRef.current?.focus();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="w-full max-w-lg rounded-[20px] border border-[var(--line-strong)] bg-[var(--surface)] p-6 text-[var(--ink)] max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2.5">
            <Settings className="h-5 w-5 text-[var(--accent)]" />
            <h2 id="settings-modal-title" className="font-display text-lg font-semibold">
              Settings
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-full p-1.5 text-[var(--muted)] hover:bg-[var(--ground)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* Theme preference */}
          <div>
            <p className="font-mono text-xs uppercase text-[var(--muted)]">Theme preference</p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {(["dark", "light", "system"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChangeTheme(opt)}
                  aria-pressed={themePref === opt}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium capitalize transition-colors ${themePref === opt
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border-[var(--line)] bg-[var(--ground)] text-[var(--ink)] hover:border-[var(--line-strong)]"
                    }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* AI Provider Selection */}
          <div>
            <p className="font-mono text-xs uppercase text-[var(--muted)]">AI provider mode</p>
            <div className="mt-2.5 space-y-2">
              {[
                {
                  id: "auto" as const,
                  label: "Automatic",
                  desc: byokActive
                    ? "Currently using your in-memory BYOK key."
                    : appAiConfigured
                      ? "Uses application-managed NVIDIA AI, with Demo Mode fallback."
                      : "Uses Demo Mode locally (server key not configured).",
                },
                {
                  id: "app" as const,
                  label: "Application-managed NVIDIA AI",
                  desc: appAiConfigured
                    ? "Server-side NVIDIA orchestration (key never exposed to browser)."
                    : "Unavailable — server NVIDIA_API_KEY is not configured.",
                  disabled: appAiConfigured === false,
                },
                {
                  id: "byok" as const,
                  label: "Personal NVIDIA API key (BYOK)",
                  desc: byokActive
                    ? "Connected in memory for this session."
                    : "Browser-only key; never sent to Agent Trio's server.",
                },
                {
                  id: "demo" as const,
                  label: "Demo Mode (Local fallback templates)",
                  desc: "Deterministic 3-agent planner and auditor with zero external API calls.",
                },
              ].map((modeOpt) => (
                <label
                  key={modeOpt.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors ${providerPref === modeOpt.id
                      ? "border-[var(--accent)] bg-[var(--ground)]"
                      : "border-[var(--line)] bg-[var(--ground)]/60 hover:border-[var(--line-strong)]"
                    } ${modeOpt.disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <input
                    type="radio"
                    name="providerPref"
                    checked={providerPref === modeOpt.id}
                    disabled={modeOpt.disabled}
                    onChange={() => {
                      onChangeProvider(modeOpt.id);
                      if (modeOpt.id === "byok" && !byokActive) {
                        onClose();
                        onOpenByok();
                      }
                    }}
                    className="mt-1 accent-[var(--accent)]"
                  />
                  <div>
                    <span className="block font-medium text-[var(--ink)]">{modeOpt.label}</span>
                    <span className="mt-0.5 block text-sm text-[var(--muted)]">{modeOpt.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Personal API key management */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--ground)] p-4">
            <div>
              <p className="text-sm font-medium text-[var(--ink)]">Personal NVIDIA API key</p>
              <p className="text-sm text-[var(--muted)]">
                {byokActive ? "Active in session memory." : "No personal key connected."}
              </p>
            </div>
            <div className="flex gap-2">
              {byokActive && (
                <button
                  type="button"
                  onClick={onClearByok}
                  className="rounded-full border border-[var(--line)] px-3.5 py-1.5 text-sm text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  Clear key
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenByok();
                }}
                className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm font-medium text-[var(--on-accent)]"
              >
                {byokActive ? "Change key" : "Add key"}
              </button>
            </div>
          </div>

          {/* Clear locally saved plans */}
          <div className="rounded-xl border border-[var(--line)] bg-[var(--ground)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[var(--ink)]">Local browser data</p>
                <p className="text-sm text-[var(--muted)]">
                  {savedCount} saved plan(s) and active checklist progress in localStorage.
                </p>
              </div>
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3.5 py-1.5 text-sm text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear data
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearSavedData();
                      setConfirmClear(false);
                    }}
                    className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-sm font-medium text-[var(--on-accent)]"
                  >
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-full border border-[var(--line)] px-3.5 py-1.5 text-sm text-[var(--muted)]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Legal links */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4 text-sm">
            <div className="flex gap-5">
              <Link
                href="/privacy"
                onClick={onClose}
                className="text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                onClick={onClose}
                className="text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
              >
                Terms of Use
              </Link>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--line)] px-4 py-1.5 text-sm text-[var(--ink)] hover:border-[var(--line-strong)]"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
