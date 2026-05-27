import type { MockRecommendation } from "@/lib/ai/types";
import type { Company } from "@/types/company";

const candidatePool = [
  {
    companyName: "SmartHR",
    industry: "SaaS",
    role: "事業開発",
    tags: ["SaaS", "人事", "BtoB", "メガベンチャー"],
    url: "https://smarthr.co.jp/recruit/",
  },
  {
    companyName: "LayerX",
    industry: "FinTech",
    role: "BizDev",
    tags: ["SaaS", "FinTech", "BtoB", "チャレンジ枠"],
    url: "https://jobs.layerx.co.jp/",
  },
  {
    companyName: "ラクス",
    industry: "SaaS",
    role: "営業",
    tags: ["SaaS", "営業職", "安定成長", "BtoB"],
    url: "https://www.rakus.co.jp/recruit/",
  },
  {
    companyName: "Speee",
    industry: "広告",
    role: "事業開発",
    tags: ["広告", "DX", "事業開発", "早期選考あり"],
    url: "https://speee.jp/recruit/",
  },
  {
    companyName: "MIXI",
    industry: "IT",
    role: "企画",
    tags: ["IT", "toC", "プロダクト", "メガベンチャー"],
    url: "https://mixi.co.jp/recruit/",
  },
  {
    companyName: "パーソルキャリア",
    industry: "人材",
    role: "企画営業",
    tags: ["人材", "営業職", "キャリア", "本命"],
    url: "https://www.persol-career.co.jp/recruit/newgraduate/",
  },
  {
    companyName: "ベイカレント",
    industry: "コンサル",
    role: "コンサルタント",
    tags: ["コンサル", "高年収", "チャレンジ枠"],
    url: "https://www.baycurrent.co.jp/recruit/",
  },
  {
    companyName: "freee",
    industry: "SaaS",
    role: "ビジネス職",
    tags: ["SaaS", "FinTech", "中小企業", "BtoB"],
    url: "https://corp.freee.co.jp/recruit/",
  },
];

export function getMockRecommendations(companies: Company[]): MockRecommendation[] {
  const existingNames = new Set(companies.map((company) => company.name.trim().toLowerCase()));
  const preferredIndustries = new Set(companies.map((company) => company.industry).filter(Boolean));
  const preferredTags = new Set(companies.flatMap((company) => company.tags));

  return candidatePool
    .filter((candidate) => !existingNames.has(candidate.companyName.toLowerCase()))
    .map((candidate, index) => {
      const industryMatch = preferredIndustries.has(candidate.industry);
      const matchedTags = candidate.tags.filter((tag) => preferredTags.has(tag));
      const baseCompany = findBaseCompany(companies, candidate.industry, candidate.tags);
      const score = Math.min(96, 58 + (industryMatch ? 16 : 0) + matchedTags.length * 7 + Math.max(0, 6 - index));

      return {
        ...candidate,
        category: getCategory(score, index),
        matchScore: score,
        reason: createReason(candidate.companyName, industryMatch, matchedTags, baseCompany?.name ?? null),
        deadline_at: getMockDeadline(index),
        baseCompanyName: baseCompany?.name ?? null,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);
}

function findBaseCompany(companies: Company[], industry: string, tags: string[]) {
  return (
    companies.find((company) => company.industry === industry) ??
    companies.find((company) => company.tags.some((tag) => tags.includes(tag))) ??
    null
  );
}

function createReason(companyName: string, industryMatch: boolean, matchedTags: string[], baseCompanyName: string | null) {
  if (baseCompanyName && matchedTags.length > 0) {
    return `${baseCompanyName}とタグが近く、${matchedTags.slice(0, 2).join("・")}の軸で比較候補にできます。`;
  }

  if (industryMatch) {
    return `${companyName}は登録済み企業と業界が近く、同格・滑り止め・チャレンジ枠の比較に使えます。`;
  }

  return "現在の応募群に足すと、業界や選考時期の分散に使える候補です。";
}

function getCategory(score: number, index: number): MockRecommendation["category"] {
  if (score >= 82 || index === 0) return "challenge";
  if (score >= 70) return "same_level";
  return "backup";
}

function getMockDeadline(index: number) {
  const date = new Date();
  date.setDate(date.getDate() + 3 + index * 3);
  return date.toISOString().slice(0, 10);
}
