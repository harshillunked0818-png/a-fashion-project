"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

/**
 * Locks the whole /admin area behind owner sign-in.
 * The sign-in page itself is exempt.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { hydrated, currentOwner } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isSignInPage = pathname === "/admin/signin";

  useEffect(() => {
    if (hydrated && !currentOwner && !isSignInPage) {
      router.replace("/admin/signin");
    }
  }, [hydrated, currentOwner, isSignInPage, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <p className="flex items-center gap-2 text-sm font-medium tracking-[0.2em] text-aqua-dark uppercase">
          <Lock className="h-4 w-4" /> Checking access…
        </p>
      </div>
    );
  }

  if (!currentOwner && !isSignInPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <p className="flex items-center gap-2 text-sm font-medium tracking-[0.2em] text-aqua-dark uppercase">
          <Lock className="h-4 w-4" /> Redirecting to sign in…
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
