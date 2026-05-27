import { CalendarPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createGoogleCalendarUrl } from "@/lib/utils/google-calendar";

type GoogleCalendarButtonProps = {
  title: string;
  date: string | null;
  details?: string | null;
  location?: string | null;
};

export function GoogleCalendarButton({ title, date, details, location }: GoogleCalendarButtonProps) {
  const href = createGoogleCalendarUrl({ title, date, details, location });

  if (!href) {
    return (
      <Button disabled size="sm" type="button" variant="outline">
        <CalendarPlus className="h-4 w-4" />
        カレンダー
      </Button>
    );
  }

  return (
    <Button asChild size="sm" variant="outline">
      <a href={href} rel="noreferrer" target="_blank">
        <CalendarPlus className="h-4 w-4" />
        Googleカレンダー
      </a>
    </Button>
  );
}
