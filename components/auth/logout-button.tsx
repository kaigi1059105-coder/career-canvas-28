"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (!isSupabaseConfigured) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    setLoading(false);

    if (error) {
      toast.error("ログアウトに失敗しました");
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  return (
    <Button disabled={loading} onClick={handleLogout} variant="outline">
      <LogOut className="h-4 w-4" />
      {loading ? "ログアウト中..." : "ログアウト"}
    </Button>
  );
}
