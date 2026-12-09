import { NextRequest, NextResponse } from "next/server";
import { getNvidiaModelName, isNvidiaConfigured } from "@/lib/agents/nvidia";
import { classifyOrchestratorError, runAgentTrio } from "@/lib/agents/orchestrator";
import { validateEventInput } from "@/lib/agents/validators";

export async function GET() {
  return NextResponse.json({
    aiConfigured: isNvidiaConfigured(),
    model: isNvidiaConfigured() ? getNvidiaModelName() : null,
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const rawRecord = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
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

  // Server-Sent Events (SSE) real-time stream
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
