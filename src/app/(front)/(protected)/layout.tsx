"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { usePathname, useRouter } from "next/navigation";
import { RootState } from "@/lib/redux/store";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { authchecked, isAuthenticated, user } = useSelector(
    (state: RootState) => state.user,
  );

  const isUnauthorized =
    authchecked &&
    (!isAuthenticated ||
      (Boolean(pathname?.startsWith("/adminPanel")) && user?.role !== "admin"));

  useEffect(() => {
    if (isUnauthorized) {
      router.replace("/home");
    }
  }, [isUnauthorized, router]);

  if (isUnauthorized) {
    return null;
  }

  return <>{children}</>;
}
