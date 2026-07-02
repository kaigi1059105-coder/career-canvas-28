import { describe, expect, it } from "vitest";

import { parseInternshipCsv } from "@/lib/internships/csv";

describe("parseInternshipCsv", () => {
  it("日本語ヘッダーのCSVを取り込める", () => {
    const csv = [
      "企業名,イベント名,卒年,締切日,URL,応募条件,業界,タグ,メモ",
      "SmartHR,28卒サマーインターン,2028,2026-06-01,https://example.com,SaaS志望者向け,SaaS,SaaS;本命,確認したい",
    ].join("\n");

    const posts = parseInternshipCsv(csv);
    expect(posts).toHaveLength(1);
    expect(posts[0].companyName).toBe("SmartHR");
    expect(posts[0].title).toBe("28卒サマーインターン");
    expect(posts[0].graduationYear).toBe(2028);
    expect(posts[0].deadline_at).toBe("2026-06-01");
    expect(posts[0].tags).toEqual(["SaaS", "本命"]);
  });

  it("必須項目（企業名・イベント名・締切日）が欠けた行はスキップされる", () => {
    const csv = [
      "企業名,イベント名,締切日",
      "A社,インターン,2026-06-01",
      ",イベント名のみ,2026-06-01",
      "B社,,2026-06-01",
      "C社,イベント,",
    ].join("\n");

    const posts = parseInternshipCsv(csv);
    expect(posts).toHaveLength(1);
    expect(posts[0].companyName).toBe("A社");
  });

  it("ダブルクォートで囲まれたカンマを扱える", () => {
    const csv = [
      "企業名,イベント名,締切日,メモ",
      '"リクルート","サマー,ジョブ",2026-07-15,"要確認, 早めに"',
    ].join("\n");

    const posts = parseInternshipCsv(csv);
    expect(posts).toHaveLength(1);
    expect(posts[0].title).toBe("サマー,ジョブ");
    expect(posts[0].memo).toBe("要確認, 早めに");
  });

  it("空のCSVやヘッダーのみは空配列を返す", () => {
    expect(parseInternshipCsv("")).toEqual([]);
    expect(parseInternshipCsv("企業名,イベント名,締切日")).toEqual([]);
  });

  it("タグは ; | 、 のいずれでも区切れる", () => {
    const csv = ["企業名,イベント名,締切日,タグ", "A社,イベント,2026-06-01,夏|本命、SaaS"].join("\n");
    const posts = parseInternshipCsv(csv);
    expect(posts[0].tags).toEqual(["夏", "本命", "SaaS"]);
  });
});
