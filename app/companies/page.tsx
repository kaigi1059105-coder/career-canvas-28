import { Suspense } from "react";

import { CompanyListPage } from "@/components/companies/company-list-page";

export default function CompaniesPage() {
  return (
    <Suspense>
      <CompanyListPage />
    </Suspense>
  );
}
