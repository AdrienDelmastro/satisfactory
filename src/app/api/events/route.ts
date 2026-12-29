import { io } from "next/cache";
import { subscribe } from "@/lib/events";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: Request) {
  await io();
  if (!(await getCurrentUser())) return new Response(null, { status: 401 });

  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(text));
      const unsubscribe = subscribe(() => send("data: change\n\n"));
      const ping = setInterval(() => send(": ping\n\n"), 25_000);

      cleanup = () => {
        clearInterval(ping);
        unsubscribe();
      };
      request.signal.addEventListener("abort", cleanup);
      send(": ok\n\n");
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
