import { NextResponse } from "next/server";
import { z } from "zod";
import { GEMINI_MODEL, getGeminiClient, buildSystemPrompt } from "@/lib/gemini";

export const runtime = "nodejs";

const schema = z.object({
  message: z.string().min(1),
  previousInteractionId: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }

  let client;
  try {
    client = getGeminiClient();
  } catch {
    return NextResponse.json(
      { error: "Chatbot chưa được cấu hình. Vui lòng thêm GEMINI_API_KEY vào file .env." },
      { status: 503 }
    );
  }

  let geminiStream;
  try {
    geminiStream = await client.interactions.create({
      model: GEMINI_MODEL,
      input: parsed.data.message,
      system_instruction: buildSystemPrompt(),
      previous_interaction_id: parsed.data.previousInteractionId,
      stream: true,
    });
  } catch (err) {
    console.error("Gemini request error:", err);
    return NextResponse.json({ error: "Không thể kết nối tới trợ lý AI." }, { status: 502 });
  }

  const iterator = geminiStream[Symbol.asyncIterator]();
  let interactionId = "";

  // The first event is always `interaction.created`, carrying the id we need
  // to thread back to the client for the next turn's `previous_interaction_id`.
  const first = await iterator.next();
  if (!first.done && first.value.event_type === "interaction.created") {
    interactionId = first.value.interaction?.id ?? "";
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        while (true) {
          const { done, value } = await iterator.next();
          if (done) break;
          if (value.event_type === "step.delta" && value.delta?.type === "text") {
            controller.enqueue(encoder.encode(value.delta.text));
          } else if (value.event_type === "error") {
            throw new Error(value.error?.message || "Gemini stream error");
          }
        }
        controller.close();
      } catch (err) {
        console.error("Gemini stream error:", err);
        controller.error(err);
      }
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Interaction-Id": interactionId,
    },
  });
}
