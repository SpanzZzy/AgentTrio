import { NextRequest, NextResponse } from "next/server";
import { getNvidiaModelName, isNvidiaConfigured } from "@/lib/agents/nvidia";
import { classifyOrchestratorError, runAgentTrio } from "@/lib/agents/orchestrator";
import { validateEventInput } from "@/lib/agents/validators";

const MAX_BODY_BYTES = 16_384;

export async function GET() {
  return NextResponse.json({
    aiConfigured: isNvidiaConfigured(),
    model: isNvidiaConfigured() ? getNvidiaModelName() : null,
  });
}

export async function POST(req: NextRequest) {
  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body.", code: "INVALID_BODY" },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload exceeds maximum allowed size.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const rawRecord =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};

  // Security guard: BYOK keys must never be transmitted to the Agent Trio backend
  if ("apiKey" in rawRecord || "nvidiaApiKey" in rawRecord) {
    return NextResponse.json(
      {
        error: "Personal API keys must never be sent to the Agent Trio backend.",
        code: "BYOK_KEY_REJECTED",
      },
      { status: 400 }
    );
  }

  const forceDemo =
    rawRecord.forceDemo === true || req.nextUrl.searchParams.get("demo") === "true";

  const validation = validateEventInput(rawRecord);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error: validation.message,
        errors: validation.errors,
        code: "VALIDATION_ERROR",
      },
      { status: 400 }
    );
  }

  const wantsStream =
    req.nextUrl.searchParams.get("stream") === "true" ||
    req.headers.get("accept")?.includes("text/event-stream");

  if (!wantsStream) {
    try {
      const result = await runAgentTrio(validation.data, { forceDemo });
      return NextResponse.json(result, { status: 200 });
    } catch (err) {
      const info = classifyOrchestratorError(err);
      return NextResponse.json(
        {
          error: info.message,
          code: info.code,
          canUseDemoFallback: info.canUseDemoFallback,
        },
        { status: 502 }
      );
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };

      try {
        const result = await runAgentTrio(validation.data, {
          forceDemo,
          onEvent: (evt) => send(evt),
        });
        send({ type: "complete", data: result });
      } catch (err) {
        const info = classifyOrchestratorError(err);
        send({
          type: "error",
          error: info.message,
          code: info.code,
          canUseDemoFallback: info.canUseDemoFallback,
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
