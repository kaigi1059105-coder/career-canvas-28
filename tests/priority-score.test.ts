import { describe, expect, it } from "vitest";

import { calculatePriorityScore } from "@/lib/utils/priority-score";
import { addDays } from "@/lib/utils/date";

function daysFromNow(days: number) {
  return addDays(new Date(), days).toISOString();
}

const baseCompany = {
  desire_rank: null,
  priority: null,
  deadline_at: null,
  selection_status: "not_applied" as const,
  next_action_due_date: null,
  last_touched_at: daysFromNow(0),
};

describe("calculatePriorityScore", () => {
  it("情報がない企業は0点", () => {
    expect(calculatePriorityScore(baseCompany)).toBe(0);
  });

  it("志望度Sは+30、Aは+20", () => {
    expect(calculatePriorityScore({ ...baseCompany, desire_rank: "s" })).toBe(30);
    expect(calculatePriorityScore({ ...baseCompany, desire_rank: "a" })).toBe(20);
  });

  it("締切3日以内は+30、7日以内は+15", () => {
    expect(calculatePriorityScore({ ...baseCompany, deadline_at: daysFromNow(2) })).toBe(30);
    expect(calculatePriorityScore({ ...baseCompany, deadline_at: daysFromNow(6) })).toBe(15);
    expect(calculatePriorityScore({ ...baseCompany, deadline_at: daysFromNow(30) })).toBe(0);
  });

  it("NEXTアクション期限が今日なら+20", () => {
    expect(calculatePriorityScore({ ...baseCompany, next_action_due_date: daysFromNow(0) })).toBe(20);
  });

  it("7日以上放置で+10", () => {
    expect(calculatePriorityScore({ ...baseCompany, last_touched_at: daysFromNow(-8) })).toBe(10);
  });

  it("最終面接フェーズは+30", () => {
    expect(calculatePriorityScore({ ...baseCompany, selection_status: "final_interview" })).toBe(30);
  });

  it("複合条件は加点方式で合算される", () => {
    const score = calculatePriorityScore({
      desire_rank: "s", // +30
      priority: "high", // +20
      deadline_at: daysFromNow(1), // +30
      selection_status: "first_interview", // +10
      next_action_due_date: daysFromNow(0), // +20
      last_touched_at: daysFromNow(-10), // +10
    });
    expect(score).toBe(120);
  });
});
