import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createIcsDownloadUrl } from "@/lib/utils/google-calendar";

type IcsDownloadButtonProps = {
  title: string;
  date: string | null;
  details?: string | null;
  location?: string | null;
};

export function IcsDownloadButton({ title, date, details, location }: IcsDownloadButtonProps) {
  const href = createIcsDownloadUrl({ title, date, details, location });

  if (!href) {
    return (
      <Button disabled size="sm" type="button" variant="outline">
        <Download className="h-4 w-4" />
        ICS
      </Button>
    );
  }

  return (
    <Button asChild size="sm" variant="outline">
      <a href={href}>
        <Download className="h-4 w-4" />
        ICS
      </a>
    </Button>
  );
}
