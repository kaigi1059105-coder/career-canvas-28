import type { InternshipCsvRow, InternshipPost } from "@/lib/internships/types";

const headerMap: Record<string, keyof InternshipCsvRow> = {
  企業名: "companyName",
  company_name: "companyName",
  イベント名: "eventName",
  event_name: "eventName",
  卒年: "graduationYear",
  graduation_year: "graduationYear",
  締切日: "deadlineAt",
  deadline_at: "deadlineAt",
  url: "url",
  URL: "url",
  応募条件: "applicationRequirements",
  application_requirements: "applicationRequirements",
  業界: "industry",
  industry: "industry",
  タグ: "tags",
  tags: "tags",
  メモ: "memo",
  memo: "memo",
};

export function parseInternshipCsv(csvText: string): InternshipPost[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((header) => header.trim());

  return lines
    .slice(1)
    .map((line, index): InternshipPost | null => {
      const cells = splitCsvLine(line);
      const row: Partial<InternshipCsvRow> = {};

      headers.forEach((header, cellIndex) => {
        const key = headerMap[header];
        if (!key) return;
        const value = cells[cellIndex]?.trim() ?? "";
        if (key === "graduationYear") row[key] = Number(value || 2028);
        else if (key === "tags") row[key] = parseTags(value);
        else row[key] = value as never;
      });

      if (!row.companyName || !row.eventName || !row.deadlineAt) return null;

      return {
        id: `csv-${Date.now()}-${index}`,
        companyName: row.companyName,
        title: row.eventName,
        industry: row.industry || "未設定",
        role: "未設定",
        graduationYear: row.graduationYear || 2028,
        internType: "summer",
        deadline_at: row.deadlineAt,
        url: row.url || "",
        sourceName: "CSVインポート",
        sourceUrl: row.url || "",
        tags: row.tags ?? [],
        summary: row.memo || "CSVから取り込んだインターン情報です。",
        applicationRequirements: row.applicationRequirements || null,
        memo: row.memo || null,
      };
    })
    .filter((post): post is InternshipPost => Boolean(post));
}

function splitCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let insideQuote = false;

  for (const char of line) {
    if (char === "\"") {
      insideQuote = !insideQuote;
      continue;
    }

    if (char === "," && !insideQuote) {
      cells.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current);
  return cells;
}

function parseTags(value: string) {
  return value
    .split(/[;|、]/)
    .map((item) => item.trim())
    .filter(Boolean);
}
