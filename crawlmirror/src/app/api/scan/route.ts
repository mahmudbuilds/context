import { NextResponse } from "next/server";
import { z } from "zod";
import { runCrawlMirrorAudit } from "@/lib/crawlmirror-engine";

export const maxDuration = 60;

const scanRequestSchema = z.object({
  url: z.string().min(3, "Enter a valid website URL."),
  deepMode: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = scanRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request payload." },
        { status: 400 }
      );
    }

    const byoKey = request.headers.get("x-context-dev-key")?.trim() || undefined;
    const report = await runCrawlMirrorAudit({
      rawUrl: parsed.data.url,
      deepMode: parsed.data.deepMode,
      apiKey: byoKey,
    });

    return NextResponse.json({ report }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected error while auditing URL.";
    const status = /invalid url|private\/local|enter a valid/i.test(message) ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
