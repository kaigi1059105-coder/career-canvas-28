export type CalendarEventInput = {
  title: string;
  date: string | null;
  details?: string | null;
  location?: string | null;
};

export function createGoogleCalendarUrl({ title, date, details, location }: CalendarEventInput) {
  if (!date) return null;

  const dates = formatCalendarDates(date);
  if (!dates) return null;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates,
  });

  if (details) params.set("details", details);
  if (location) params.set("location", location);

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function createIcsDownloadUrl({ title, date, details, location }: CalendarEventInput) {
  if (!date) return null;

  const params = new URLSearchParams({
    title,
    date,
  });

  if (details) params.set("details", details);
  if (location) params.set("location", location);

  return `/api/calendar/ics?${params.toString()}`;
}

export function createIcsContent({ title, date, details, location }: CalendarEventInput) {
  if (!date) return null;

  const dates = formatIcsDates(date);
  if (!dates) return null;

  const now = formatDateTimeUtc(new Date());
  const uid = `${now}-${slugify(title)}@career-canvas-28`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Career Canvas 28//JA",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `SUMMARY:${escapeIcsText(title)}`,
    dates.startKey === "DTSTART;VALUE=DATE" ? `${dates.startKey}:${dates.start}` : `DTSTART:${dates.start}`,
    dates.endKey === "DTEND;VALUE=DATE" ? `${dates.endKey}:${dates.end}` : `DTEND:${dates.end}`,
  ];

  if (details) lines.push(`DESCRIPTION:${escapeIcsText(details)}`);
  if (location) lines.push(`LOCATION:${escapeIcsText(location)}`);

  lines.push("END:VEVENT", "END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

function formatCalendarDates(value: string) {
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

  if (isDateOnly) {
    const start = new Date(`${value}T00:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return `${formatDateOnly(start)}/${formatDateOnly(end)}`;
  }

  const start = new Date(value);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start);
  end.setHours(end.getHours() + 1);
  return `${formatDateTimeUtc(start)}/${formatDateTimeUtc(end)}`;
}

function formatIcsDates(value: string) {
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

  if (isDateOnly) {
    const start = new Date(`${value}T00:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return {
      startKey: "DTSTART;VALUE=DATE",
      endKey: "DTEND;VALUE=DATE",
      start: formatDateOnly(start),
      end: formatDateOnly(end),
    };
  }

  const start = new Date(value);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start);
  end.setHours(end.getHours() + 1);
  return {
    startKey: "DTSTART",
    endKey: "DTEND",
    start: formatDateTimeUtc(start),
    end: formatDateTimeUtc(end),
  };
}

function formatDateOnly(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function formatDateTimeUtc(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event";
}
