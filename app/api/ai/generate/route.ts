import { NextResponse } from "next/server";

import { generateAiContent } from "@/lib/ai/provider";
import type { AiGenerateRequest } from "@/lib/ai/types";

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<AiGenerateRequest>;

  if (!body.kind) {
    return NextResponse.json({ error: "kind is required" }, { status: 400 });
  }

  const result = await generateAiContent({
    kind: body.kind,
    companyName: body.companyName,
    mode: body.mode,
    sourceText: body.sourceText,
    context: body.context,
  });

  return NextResponse.json(result);
}
