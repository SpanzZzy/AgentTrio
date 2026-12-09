"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck, X } from "lucide-react";
import { DEFAULT_BYOK_MODEL } from "@/lib/agents/prompts";

interface ByokModalProps {
  open: boolean;
  hasActiveKey: boolean;
  currentModel: string;
  onConnect: (apiKey: string, model: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export function ByokModal({
  open,
  hasActiveKey,
  currentModel,
  onConnect,
  onClear,
  onClose,
}: ByokModalProps) {
  const [keyInput, setKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState(currentModel || DEFAULT_BYOK_MODEL);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    queueMicrotask(() => {
      setModel(currentModel || DEFAULT_BYOK_MODEL);
      setError("");
      setKeyInput("");
      setShowKey(false);
      inputRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, currentModel, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setError("Enter your NVIDIA API key to connect.");
      return;
    }
    if (trimmed.length < 12) {
      setError("This does not look like a valid NVIDIA API key.");
      return;
    }
    setKeyInput("");
    setShowKey(false);
    onConnect(trimmed, model);
  };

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
        aria-labelledby="byok-modal-title"
        className="w-full max-w-md rounded-[20px] border border-[var(--line-strong)] bg-[var(--surface)] p-6 text-[var(--ink)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--ground)] text-[var(--accent)]">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h2 id="byok-modal-title" className="font-display text-lg font-semibold">
                Use your own API key
              </h2>
              <p className="text-sm text-[var(--muted)]">Browser-only NVIDIA BYOK</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close API key modal"
            className="rounded-full p-1.5 text-[var(--muted)] hover:bg-[var(--ground)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {hasActiveKey && (
          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--ground)] px-3.5 py-2.5 text-sm">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <ShieldCheck className="h-4 w-4" />
              USING YOUR NVIDIA KEY
            </span>
            <button
              type="button"
              onClick={() => {
                setKeyInput("");
                onClear();
              }}
              className="text-sm font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
            >
              Disconnect
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="byok-key-input" className="block text-sm font-medium text-[var(--ink)]">
              NVIDIA API key
            </label>
            <div className="mt-2 flex items-center rounded-xl border border-[var(--line)] bg-[var(--ground)] focus-within:border-[var(--accent)]">
              <input
                ref={inputRef}
                id="byok-key-input"
                type={showKey ? "text" : "password"}
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  setError("");
                }}
                autoComplete="off"
                spellCheck={false}
                placeholder="nvapi-..."
                aria-invalid={Boolean(error)}
                className="w-full rounded-l-xl bg-transparent px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
                className="px-3.5 py-2.5 text-[var(--muted)] hover:text-[var(--ink)]"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && <p className="mt-1.5 text-sm text-[var(--accent)]">{error}</p>}
          </div>

          <div>
            <label htmlFor="byok-model-select" className="block text-sm font-medium text-[var(--ink)]">
              NVIDIA model
            </label>
            <select
              id="byok-model-select"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--ground)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value={DEFAULT_BYOK_MODEL}>{DEFAULT_BYOK_MODEL} (Default)</option>
              <option value="moonshotai/kimi-k3.1-pro">moonshotai/kimi-k3.1-pro</option>
            </select>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--ground)] p-3.5 text-sm leading-relaxed text-[var(--muted)] space-y-1.5">
            <p>
              Kept in browser memory only for this session and cleared on refresh or disconnect.
              Never sent to the Agent Trio backend or saved to storage.
            </p>
            <p>
              Using your own key provides your own NVIDIA API access and quota; it does not
              automatically improve model quality. Requests are sent directly from your browser to
              NVIDIA (subject to NVIDIA CORS support).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setKeyInput("");
                setError("");
                onClear();
                onClose();
              }}
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            >
              Clear key
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--ink)] hover:border-[var(--line-strong)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--on-accent)] transition-opacity hover:opacity-90"
              >
                Connect
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
