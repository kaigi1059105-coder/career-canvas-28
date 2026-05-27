"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";

const publicPrefixes = ["/login", "/auth"];

export function ConditionalAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPublic = publicPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (isPublic) return <>{children}</>;

  return <AppShell>{children}</AppShell>;
}
