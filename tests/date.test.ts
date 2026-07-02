import { describe, expect, it } from "vitest";

import {
  addDays,
  formatDateJa,
  getDaysSince,
  getDaysUntil,
  isBeforeToday,
  isSameDay,
  isWithinDays,
  startOfDay,
  toDateInputValue,
} from "@/lib/utils/date";

const base = new Date("2026-07-02T09:00:00");

function iso(daysFromBase: number) {
  return addDays(base, daysFromBase).toISOString();
}

describe("getDaysUntil", () => {
  it("今日の締切は0を返す", () => {
    expect(getDaysUntil(iso(0), base)).toBe(0);
  });

  it("3日後の締切は3を返す", () => {
    expect(getDaysUntil(iso(3), base)).toBe(3);
  });

  it("過去の締切は負の値を返す", () => {
    expect(getDaysUntil(iso(-2), base)).toBe(-2);
  });

  it("nullや不正な値はnullを返す", () => {
    expect(getDaysUntil(null, base)).toBeNull();
    expect(getDaysUntil("invalid-date", base)).toBeNull();
  });
});

describe("getDaysSince", () => {
  it("7日前は7を返す", () => {
    expect(getDaysSince(iso(-7), base)).toBe(7);
  });
});

describe("isWithinDays", () => {
  it("7日以内の締切はtrue", () => {
    expect(isWithinDays(iso(7), 7, base)).toBe(true);
    expect(isWithinDays(iso(0), 7, base)).toBe(true);
  });

  it("8日後や過去の締切はfalse", () => {
    expect(isWithinDays(iso(8), 7, base)).toBe(false);
    expect(isWithinDays(iso(-1), 7, base)).toBe(false);
  });
});

describe("isSameDay / isBeforeToday", () => {
  it("同じ日はtrue", () => {
    expect(isSameDay(iso(0), base)).toBe(true);
    expect(isSameDay(iso(1), base)).toBe(false);
  });

  it("昨日はisBeforeTodayがtrue", () => {
    expect(isBeforeToday(iso(-1), base)).toBe(true);
    expect(isBeforeToday(iso(0), base)).toBe(false);
  });
});

describe("formatDateJa / toDateInputValue / startOfDay", () => {
  it("未設定の値は「未設定」を返す", () => {
    expect(formatDateJa(null)).toBe("未設定");
    expect(formatDateJa("not-a-date")).toBe("未設定");
  });

  it("日付入力用の値はYYYY-MM-DDになる", () => {
    expect(toDateInputValue("2026-07-02T09:00:00Z")).toBe("2026-07-02");
    expect(toDateInputValue(null)).toBe("");
  });

  it("startOfDayは0時0分になる", () => {
    const start = startOfDay(base);
    expect(start.getHours()).toBe(0);
    expect(start.getMinutes()).toBe(0);
  });
});
