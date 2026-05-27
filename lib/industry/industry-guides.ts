import { INDUSTRIES } from "@/lib/constants";

export type IndustryGuide = {
  name: string;
  summary: string;
  businessModel: string;
  customers: string;
  revenue: string;
  workStyle: string;
  newGradExperience: string;
  interviewPoints: string;
  motivationAngles: string;
  examples: string[];
  cautions: string;
};

const defaultGuide = {
  businessModel: "商品・サービスを通じて顧客の課題を解決し、販売・利用料・手数料・継続契約などで収益を得ます。",
  customers: "法人顧客、個人顧客、自治体、パートナー企業など、業界によって幅があります。",
  revenue: "販売収益、月額利用料、広告収益、手数料、プロジェクト収益などが中心です。",
  workStyle: "営業、企画、マーケティング、事業開発、運用改善、顧客支援など幅広い職種があります。",
  newGradExperience: "顧客理解、課題整理、提案、調整、数字管理、チームで成果を出す経験を積みやすいです。",
  interviewPoints: "なぜその業界か、どの顧客課題に関心があるか、自分の経験とどうつながるかを見られやすいです。",
  motivationAngles: "社会や顧客のどんな変化を支えたいのか、自分の強みをどう活かせるのかを軸に話すと自然です。",
  cautions: "業界イメージだけで語らず、顧客・収益構造・仕事内容まで具体化しておくと面接で強いです。",
};

const guideOverrides: Record<string, Partial<IndustryGuide>> = {
  人材: {
    summary: "企業と人の出会いを作り、採用・育成・定着・キャリア支援を行う業界です。",
    businessModel: "求人広告、人材紹介、派遣、採用支援、HR SaaSなどがあります。",
    examples: ["リクルート", "ビズリーチ", "レバレジーズ", "パーソルキャリア"],
    motivationAngles: "人の意思決定や企業成長を支えたい、という軸と相性が良いです。",
  },
  "人材・IT": {
    summary: "人材サービスにITやデータを組み合わせ、採用や働き方の課題を解決する業界です。",
    examples: ["リクルート", "ビズリーチ", "ディップ", "SmartHR"],
  },
  IT: {
    summary: "ソフトウェアやデータで企業・社会の仕組みを効率化する業界です。",
    examples: ["DeNA", "楽天グループ", "LINEヤフー", "NTTデータ"],
  },
  SaaS: {
    summary: "クラウド上のソフトウェアを継続利用してもらい、企業課題を解決する業界です。",
    businessModel: "月額課金、従量課金、導入支援、アップセルなどが中心です。",
    examples: ["Sansan", "SmartHR", "freee", "マネーフォワード"],
  },
  FinTech: {
    summary: "金融とテクノロジーを組み合わせ、決済・会計・融資・資産管理などを便利にする業界です。",
    examples: ["マネーフォワード", "LayerX", "PayPay", "freee"],
  },
  広告: {
    summary: "企業の商品やサービスを、生活者に伝わる形で設計・配信・改善する業界です。",
    examples: ["電通", "博報堂", "ADK", "サイバーエージェント"],
  },
  マーケティング: {
    summary: "顧客理解、調査、販促、ブランド設計を通じて売れる仕組みを作る業界です。",
    examples: ["マクロミル", "インテージ", "電通デジタル", "博報堂"],
  },
  コンサル: {
    summary: "企業の経営・業務・IT課題を整理し、解決策の設計や実行を支援する業界です。",
    examples: ["アクセンチュア", "デロイト", "PwC", "野村総合研究所"],
  },
  総合デベロッパー: {
    summary: "オフィス、商業施設、住宅、街づくりなどを長期視点で企画・開発する業界です。",
    examples: ["三井不動産", "三菱地所", "東急不動産", "住友不動産"],
  },
  商業系デベロッパー: {
    summary: "商業施設や複合施設を企画し、人が集まる場を作る不動産業界です。",
    examples: ["森ビル", "三井不動産", "東急不動産", "ルミネ"],
  },
  住宅系デベロッパー: {
    summary: "マンションや住宅開発を通じて、暮らしの基盤を作る業界です。",
    examples: ["野村不動産", "住友不動産", "大和ハウス工業", "積水ハウス"],
  },
  不動産仲介: {
    summary: "不動産を売りたい人・買いたい人・借りたい人をつなぐ業界です。",
    examples: ["三井不動産リアルティ", "東急リバブル", "住友不動産販売"],
  },
  買取再販: {
    summary: "中古不動産を買い取り、価値を高めて再販売する業界です。",
    examples: ["インテリックス", "スター・マイカ", "ムゲンエステート"],
  },
  金融: {
    summary: "お金の流れを支え、企業や個人の意思決定を資金面から支援する業界です。",
    examples: ["三菱UFJ銀行", "三井住友銀行", "野村證券", "東京海上日動"],
  },
  商社: {
    summary: "商品、情報、資金、人をつなぎ、国内外で事業を作る業界です。",
    examples: ["三菱商事", "三井物産", "伊藤忠商事", "丸紅"],
  },
  メーカー: {
    summary: "製品を企画・開発・生産し、生活や産業に届ける業界です。",
    examples: ["トヨタ", "ソニー", "パナソニック", "日立"],
  },
  食品: {
    summary: "食を通じて生活者の健康、楽しさ、日常を支える業界です。",
    examples: ["味の素", "日清食品", "明治", "サントリー"],
  },
  小売: {
    summary: "商品を生活者に届け、購買体験を設計する業界です。",
    examples: ["イオン", "セブン＆アイ", "ニトリ", "ファーストリテイリング"],
  },
  通信: {
    summary: "人・企業・社会をつなぐ通信インフラやサービスを支える業界です。",
    examples: ["NTTドコモ", "KDDI", "ソフトバンク", "楽天モバイル"],
  },
  物流: {
    summary: "モノの流れを設計し、社会や企業活動を支える業界です。",
    examples: ["日本通運", "ヤマト運輸", "SGホールディングス", "郵船ロジスティクス"],
  },
  再エネ: {
    summary: "太陽光・風力などの再生可能エネルギーで、脱炭素を進める業界です。",
    examples: ["レノバ", "ユーラスエナジー", "ENEOS Renewable Energy"],
  },
};

export const INDUSTRY_GUIDES: Record<string, IndustryGuide> = Object.fromEntries(
  INDUSTRIES.map((industry) => {
    const override = guideOverrides[industry.value] ?? {};
    return [
      industry.value,
      {
        name: industry.label,
        summary: `${industry.label}は、顧客や社会の課題をその領域ならではの方法で解決する業界です。`,
        ...defaultGuide,
        examples: [`${industry.label}の代表企業は今後追加予定`],
        ...override,
      },
    ];
  }),
) as Record<string, IndustryGuide>;

export function getIndustryGuide(industry: string | null | undefined) {
  if (!industry) return null;
  return INDUSTRY_GUIDES[industry.trim()] ?? null;
}
