import { CompanyCanvas } from "@/components/companies/company-canvas";

type CompanyDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CompanyDetailPage({ params }: CompanyDetailPageProps) {
  const { id } = await params;
  return <CompanyCanvas companyId={id} />;
}
