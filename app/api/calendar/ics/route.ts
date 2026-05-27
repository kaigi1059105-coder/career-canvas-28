import { NextResponse } from "next/server";

import { createIcsContent } from "@/lib/utils/google-calendar";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title") || "Career Canvas 28";
  const date = searchParams.get("date");
  const details = searchParams.get("details");
  const location = searchParams.get("location");
  const content = createIcsContent({ title, date, details, location });

  if (!content) {
    return NextResponse.json({ error: "Invalid calendar event" }, { status: 400 });
  }

  return new NextResponse(content, {
    headers: {
      "Content-Disposition": `attachment; filename="${sanitizeFilename(title)}.ics"`,
      "Content-Type": "text/calendar; charset=utf-8",
    },
  });
}

function sanitizeFilename(value: string) {
  return value.replace(/[\\/:*?"<>|]/g, "_").slice(0, 80) || "career-canvas-event";
}
