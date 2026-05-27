export type UserProfile = {
  id: string;
  name: string | null;
  email: string;
  graduation_year: number;
  target_industries: string[];
  target_roles: string[];
  career_axis: string | null;
  created_at: string;
  updated_at: string;
};
