import { describe, expect, it } from "vitest";

import { calculateDeadlineRisk, getHighDeadlineRiskCompanies } from "@/lib/utils/deadline-risk";
import { addDays } from "@/lib/utils/date";

function daysFromNow(days: number) {
  return addDays(new Date(), days).toISOString();
}

const baseCompany = {
  deadline_at: null as string | null,
  next_action_type: "analyze_company" as const,
  application_decision: "apply" as const,
  selection_status: "es_submitted" as const,
  desire_rank: "b" as const,
  last_touched_at: daysFromNow(0),
};

describe("calculateDeadlineRisk", () => {
  it("締切超過はスコア100で赤", () => {
    const risk = calculateDeadlineRisk({ ...baseCompany, deadline_at: daysFromNow(-1) });
    expect(risk.score).toBe(100);
    expect(risk.level).toBe("red");
    expect(risk.reasons).toContain("締切超過");
  });

  it("24時間以内は赤", () => {
    const risk = calculateDeadlineRisk({ ...baseCompany, deadline_at: daysFromNow(1) });
    expect(risk.level).toBe("red");
  });

  it("3日以内は橙", () => {
    const risk = calculateDeadlineRisk({ ...baseCompany, deadline_at: daysFromNow(3) });
    expect(risk.level).toBe("orange");
  });

  it("7日以内は黄", () => {
    const risk = calculateDeadlineRisk({ ...baseCompany, deadline_at: daysFromNow(6) });
    expect(risk.level).toBe("yellow");
  });

  it("余裕があれば青", () => {
    const risk = calculateDeadlineRisk({ ...baseCompany, deadline_at: daysFromNow(30) });
    expect(risk.level).toBe("blue");
    expect(risk.reasons).toContain("余裕あり");
  });

  it("選考終了済みの企業はスコア0", () => {
    const risk = calculateDeadlineRisk({
      ...baseCompany,
      selection_status: "rejected_es",
      deadline_at: daysFromNow(1),
    });
    expect(risk.score).toBe(0);
    expect(risk.label).toBe("終了");
  });

  it("NEXT未設定は加点される", () => {
    const withNext = calculateDeadlineRisk({ ...baseCompany, deadline_at: daysFromNow(6) });
    const withoutNext = calculateDeadlineRisk({
      ...baseCompany,
      deadline_at: daysFromNow(6),
      next_action_type: null,
    });
    expect(withoutNext.score).toBeGreaterThan(withNext.score);
    expect(withoutNext.reasons).toContain("NEXT未設定");
  });

  it("志望度S/Aで7日以上放置は加点される", () => {
    const risk = calculateDeadlineRisk({
      ...baseCompany,
      desire_rank: "s",
      last_touched_at: daysFromNow(-8),
      deadline_at: daysFromNow(30),
    });
    expect(risk.reasons).toContain("志望度S/Aで放置");
  });
});

describe("getHighDeadlineRiskCompanies", () => {
  it("赤・橙のみをスコア降順で返す", () => {
    const companies = [
      { ...baseCompany, deadline_at: daysFromNow(30) }, // blue
      { ...baseCompany, deadline_at: daysFromNow(-1) }, // red 100
      { ...baseCompany, deadline_at: daysFromNow(3) }, // orange
    ];
    const result = getHighDeadlineRiskCompanies(companies);
    expect(result).toHaveLength(2);
    expect(result[0].risk.level).toBe("red");
    expect(result[1].risk.level).toBe("orange");
  });
});
