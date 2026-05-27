import type { Priority, TaskStatus } from "@/lib/constants";

export type Task = {
  id: string;
  user_id: string;
  company_id: string | null;
  title: string;
  due_date: string | null;
  priority: Priority | null;
  status: TaskStatus;
  memo: string | null;
  created_at: string;
  updated_at: string;
};
