import type { ReminderStatus, ReminderType } from "@/lib/constants";

export type Reminder = {
  id: string;
  user_id: string;
  company_id: string | null;
  task_id: string | null;
  title: string;
  remind_type: ReminderType;
  remind_at: string | null;
  status: ReminderStatus;
  memo: string | null;
  created_at: string;
  updated_at: string;
};
