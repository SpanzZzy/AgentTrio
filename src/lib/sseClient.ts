import { EventInput, OrchestratorStreamEvent, PlanResponse } from "./types";

export interface StreamPlanCallbacks {
  onAgentUpdate: (event: Extract<OrchestratorStreamEvent, { type: "agent_update" }>) => void;
  onComplete: (data: PlanResponse) => void;
  onError: (err: { message: string; code: string; canUseDemoFallback: boolean }) => void;
}

/**
 * Streams three-agent progress events from POST /api/plan?stream=true.
 */
export async function streamPlanFromServer(
  input: EventInput,
  options: { forceDemo: boolean; signal: AbortSignal },
  callbacks: StreamPlanCallbacks
): Promise<void> {
  const res = await fetch("/api/plan?stream=true", {
    method: "POST",
    signal: options.signal,
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      ...input,
      forceDemo: options.forceDemo,
    }),
  });

  if (!res.ok || !res.body) {
    const errJson = await res.json().catch(() => ({}));
    callbacks.onError({
      message: errJson.error || `Request failed (${res.status}).`,
      code: errJson.code || "HTTP_ERROR",
      canUseDemoFallback: errJson.canUseDemoFallback ?? true,
    });
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let receivedTerminalEvent = false;

  const processChunk = (chunk: string) => {
    const dataLine = chunk.split("\n").find((line) => line.startsWith("data: "));
    if (!dataLine) return;
    let event: OrchestratorStreamEvent;
    try {
      event = JSON.parse(dataLine.slice(6)) as OrchestratorStreamEvent;
    } catch {
      return;
    }
    if (event.type === "agent_update") {
      callbacks.onAgentUpdate(event);
    } else if (event.type === "complete") {
      receivedTerminalEvent = true;
      callbacks.onComplete(event.data);
    } else if (event.type === "error") {
      receivedTerminalEvent = true;
      callbacks.onError({
        message: event.error,
        code: event.code,
        canUseDemoFallback: event.canUseDemoFallback,
      });
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";
    for (const chunk of chunks) {
      processChunk(chunk);
    }
  }

  if (buffer.trim()) {
    processChunk(buffer);
  }

  if (!receivedTerminalEvent) {
    callbacks.onError({
      message:
        "The AI stream ended before completing (the server may have timed out). Retry or use Demo Mode.",
      code: "STREAM_INTERRUPTED",
      canUseDemoFallback: true,
    });
  }
}
