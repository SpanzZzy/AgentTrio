"use client";

import { FormEvent, useEffect, useState } from "react";
import { AlertCircle, Calendar, KeyRound, Loader2, RefreshCw, Users, Wallet } from "lucide-react";
import { CURRENCIES, CurrencyCode, EVENT_TYPES, EventInput, EventType } from "@/lib/types";

interface EventPlannerFormProps {
  isRunning: boolean;
  activeModeLabel: string;
  byokActive: boolean;
  appAiConfigured: boolean | null;
  serverError: { message: string; code?: string; canUseDemoFallback?: boolean } | null;
  onOpenByok: () => void;
  onSwitchToAppMode: () => void;
  onSubmit: (input: EventInput, options?: { forceDemo?: boolean }) => void;
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

function getTodayString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function EventPlannerForm({
  isRunning,
  activeModeLabel,
  byokActive,
  appAiConfigured,
  serverError,
  onOpenByok,
  onSwitchToAppMode,
  onSubmit,
}: EventPlannerFormProps) {
  const [todayStr, setTodayStr] = useState<string>("");
  const [eventType, setEventType] = useState<EventType>("College Fest");
  const [customEventType, setCustomEventType] = useState("");
  const [eventDate, setEventDate] = useState<string>("");

  useEffect(() => {
    queueMicrotask(() => {
      const today = getTodayString();
      setTodayStr(today);
      setEventDate((prev) => prev || getDefaultDate());
    });
  }, []);

  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [totalBudget, setTotalBudget] = useState<string>("50000");
  const [guestCount, setGuestCount] = useState<string>("200");
  const [eventName, setEventName] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const buildValidatedInput = (): EventInput | null => {
    const errors: Record<string, string> = {};

    if (eventType === "Other / Custom" && customEventType.trim().length < 2) {
      errors.customEventType = "Please enter your custom event type.";
    }

    if (!eventDate) {
      errors.eventDate = "Please select an event date.";
    } else if (todayStr && eventDate < todayStr) {
      errors.eventDate = "Event date cannot be in the past.";
    }

    const parsedBudget = Number(totalBudget);
    if (!totalBudget || Number.isNaN(parsedBudget) || parsedBudget <= 0) {
      errors.totalBudget = "Enter a valid positive budget.";
    }

    const parsedGuests = Number(guestCount);
    if (
      !guestCount ||
      Number.isNaN(parsedGuests) ||
      !Number.isInteger(parsedGuests) ||
      parsedGuests < 1
    ) {
      errors.guestCount = "Enter a whole number of at least 1 guest.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return null;

    return {
      eventType,
      customEventType: eventType === "Other / Custom" ? customEventType.trim() : undefined,
      eventDate,
      totalBudget: parsedBudget,
      currency,
      guestCount: parsedGuests,
      eventName: eventName.trim() || undefined,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
    };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const valid = buildValidatedInput();
    if (!valid) return;
    onSubmit(valid);
  };

  const applyPreset = (preset: {
    eventType: EventType;
    budget: string;
    guests: string;
    name: string;
    location: string;
  }) => {
    setEventType(preset.eventType);
    setCurrency("INR");
    setTotalBudget(preset.budget);
    setGuestCount(preset.guests);
    setEventName(preset.name);
    setLocation(preset.location);
    setFieldErrors({});
  };

  const currencySymbol = CURRENCIES[currency].symbol;
  const inputBaseClass =
    "w-full rounded-xl border border-[var(--line)] bg-[var(--ground)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none disabled:opacity-60";

  return (
    <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-label text-sm uppercase text-[var(--muted)]">003 / Your event</p>
          <h2 className="font-display mt-3 text-2xl font-semibold text-[var(--ink)] sm:text-4xl">
            Let&rsquo;s put your event together.
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">
            Start with a few details. Your agents will handle the planning.
          </p>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap gap-2" aria-label="Example event presets">
          <button
            type="button"
            disabled={isRunning}
            onClick={() =>
              applyPreset({
                eventType: "College Fest",
                budget: "50000",
                guests: "200",
                name: "TechPulse Annual Fest",
                location: "Main Campus Quad",
              })
            }
            className="rounded-full border border-[var(--line)] bg-[var(--ground)] px-3.5 py-1.5 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
          >
            College Fest
          </button>
          <button
            type="button"
            disabled={isRunning}
            onClick={() =>
              applyPreset({
                eventType: "Birthday Party",
                budget: "18000",
                guests: "25",
                name: "Rhea's 25th Dinner",
                location: "Rooftop Terrace",
              })
            }
            className="rounded-full border border-[var(--line)] bg-[var(--ground)] px-3.5 py-1.5 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
          >
            Birthday Party
          </button>
          <button
            type="button"
            disabled={isRunning}
            onClick={() =>
              applyPreset({
                eventType: "Workshop",
                budget: "22000",
                guests: "40",
                name: "AI Builders Bootcamp",
                location: "Innovation Hub Hall B",
              })
            }
            className="rounded-full border border-[var(--line)] bg-[var(--ground)] px-3.5 py-1.5 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
          >
            Workshop
          </button>
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-6 flex flex-col gap-4 rounded-xl border border-[var(--accent)] bg-[var(--ground)] p-4 text-sm text-[var(--ink)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <div>
              <p className="font-medium text-[var(--accent)]">
                {serverError.code === "CORS_BLOCKED"
                  ? "Direct Browser Request Blocked (CORS)"
                  : "Could not complete AI generation"}
              </p>
              <p className="mt-0.5 text-sm text-[var(--muted)]">{serverError.message}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {serverError.code === "CORS_BLOCKED" && appAiConfigured && (
              <button
                type="button"
                disabled={isRunning}
                onClick={onSwitchToAppMode}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)] px-4 py-1.5 text-sm font-medium text-[var(--accent)]"
              >
                Use App-Managed Mode
              </button>
            )}
            <button
              type="button"
              disabled={isRunning}
              onClick={() => {
                const valid = buildValidatedInput();
                if (valid) onSubmit(valid);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
            {serverError.canUseDemoFallback && (
              <button
                type="button"
                disabled={isRunning}
                onClick={() => {
                  const valid = buildValidatedInput();
                  if (valid) onSubmit(valid, { forceDemo: true });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm font-medium text-[var(--on-accent)] hover:opacity-90"
              >
                Use Demo Mode
              </button>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Event Type */}
          <div>
            <label htmlFor="eventType" className="block text-sm font-medium text-[var(--ink)]">
              Event type <span className="text-[var(--accent)]">*</span>
            </label>
            <select
              id="eventType"
              value={eventType}
              disabled={isRunning}
              onChange={(e) => setEventType(e.target.value as EventType)}
              className={`mt-2 ${inputBaseClass}`}
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type} className="bg-[var(--surface)] text-[var(--ink)]">
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Event Date */}
          <div>
            <label htmlFor="eventDate" className="block text-sm font-medium text-[var(--ink)]">
              Event date <span className="text-[var(--accent)]">*</span>
            </label>
            <div className="relative mt-2">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                id="eventDate"
                type="date"
                min={todayStr}
                value={eventDate}
                disabled={isRunning}
                onChange={(e) => {
                  setEventDate(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, eventDate: "" }));
                }}
                aria-invalid={Boolean(fieldErrors.eventDate)}
                aria-describedby={fieldErrors.eventDate ? "err-eventDate" : undefined}
                className={`${inputBaseClass} pl-10`}
              />
            </div>
            {fieldErrors.eventDate && (
              <p id="err-eventDate" role="alert" className="mt-1.5 text-sm text-[var(--accent)]">
                {fieldErrors.eventDate}
              </p>
            )}
          </div>

          {/* Total Budget */}
          <div>
            <label htmlFor="totalBudget" className="block text-sm font-medium text-[var(--ink)]">
              Total budget ({currencySymbol}) <span className="text-[var(--accent)]">*</span>
            </label>
            <div className="mt-2 flex rounded-xl border border-[var(--line)] bg-[var(--ground)] focus-within:border-[var(--accent)]">
              <select
                aria-label="Currency"
                value={currency}
                disabled={isRunning}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded-l-xl border-r border-[var(--line)] bg-[var(--surface)] px-2.5 py-2.5 text-sm font-medium text-[var(--ink)] focus:outline-none"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code} className="bg-[var(--surface)]">
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
              <div className="relative flex-1">
                <Wallet className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  id="totalBudget"
                  type="number"
                  min={1}
                  step="any"
                  value={totalBudget}
                  disabled={isRunning}
                  onChange={(e) => {
                    setTotalBudget(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, totalBudget: "" }));
                  }}
                  placeholder="50000"
                  aria-invalid={Boolean(fieldErrors.totalBudget)}
                  aria-describedby={fieldErrors.totalBudget ? "err-totalBudget" : undefined}
                  className="w-full rounded-r-xl bg-transparent py-2.5 pl-9 pr-3 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>
            {fieldErrors.totalBudget && (
              <p id="err-totalBudget" role="alert" className="mt-1.5 text-sm text-[var(--accent)]">
                {fieldErrors.totalBudget}
              </p>
            )}
          </div>

          {/* Number of Guests */}
          <div>
            <label htmlFor="guestCount" className="block text-sm font-medium text-[var(--ink)]">
              Number of guests <span className="text-[var(--accent)]">*</span>
            </label>
            <div className="relative mt-2">
              <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                id="guestCount"
                type="number"
                min={1}
                step={1}
                value={guestCount}
                disabled={isRunning}
                onChange={(e) => {
                  setGuestCount(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, guestCount: "" }));
                }}
                placeholder="200"
                aria-invalid={Boolean(fieldErrors.guestCount)}
                aria-describedby={fieldErrors.guestCount ? "err-guestCount" : undefined}
                className={`${inputBaseClass} pl-10`}
              />
            </div>
            {fieldErrors.guestCount && (
              <p id="err-guestCount" role="alert" className="mt-1.5 text-sm text-[var(--accent)]">
                {fieldErrors.guestCount}
              </p>
            )}
          </div>
        </div>

        {eventType === "Other / Custom" && (
          <div>
            <label htmlFor="customEventType" className="block text-sm font-medium text-[var(--ink)]">
              Specify custom event type <span className="text-[var(--accent)]">*</span>
            </label>
            <input
              id="customEventType"
              type="text"
              value={customEventType}
              disabled={isRunning}
              onChange={(e) => {
                setCustomEventType(e.target.value);
                setFieldErrors((prev) => ({ ...prev, customEventType: "" }));
              }}
              placeholder="e.g. Charity Gala, Product Launch, Alumni Reunion"
              aria-invalid={Boolean(fieldErrors.customEventType)}
              aria-describedby={fieldErrors.customEventType ? "err-customEventType" : undefined}
              className={`mt-2 ${inputBaseClass}`}
            />
            {fieldErrors.customEventType && (
              <p id="err-customEventType" role="alert" className="mt-1.5 text-sm text-[var(--accent)]">
                {fieldErrors.customEventType}
              </p>
            )}
          </div>
        )}

        {/* Optional Details */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="eventName" className="block text-sm font-medium text-[var(--muted)]">
              Event name (optional)
            </label>
            <input
              id="eventName"
              type="text"
              value={eventName}
              disabled={isRunning}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g. Horizon Tech Summit"
              className={`mt-2 ${inputBaseClass}`}
            />
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-[var(--muted)]">
              Location (optional)
            </label>
            <input
              id="location"
              type="text"
              value={location}
              disabled={isRunning}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru / Campus Quad"
              className={`mt-2 ${inputBaseClass}`}
            />
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-[var(--muted)]">
              Additional requirements (optional)
            </label>
            <input
              id="notes"
              type="text"
              value={notes}
              disabled={isRunning}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Vegetarian catering, outdoor stage"
              className={`mt-2 ${inputBaseClass}`}
            />
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
            <span>{activeModeLabel}</span>
            <button
              type="button"
              onClick={onOpenByok}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] underline underline-offset-4 hover:opacity-85"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {byokActive ? "USING YOUR NVIDIA KEY" : "Use your own API key"}
            </button>
          </div>

          <button
            type="submit"
            disabled={isRunning}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 font-mono text-sm font-medium text-[var(--on-accent)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRunning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AGENTS COLLABORATING...</span>
              </>
            ) : (
              <span>GENERATE EVENT PLAN &rarr;</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
