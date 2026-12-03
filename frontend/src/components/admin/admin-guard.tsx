"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { LoadingBlock } from "@/components/ui/feedback";
import { useHasMounted, useSession } from "@/hooks/use-session";
import { clearSession, isTokenExpired, readSession } from "@/lib/session";
import { markSessionExpired } from "@/lib/auth-flash";

function readStoredToken(): string | null {
  try {
    const raw = sessionStorage.getItem("dossier.session");
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !("token" in parsed)) return null;
    return typeof parsed.token === "string" ? parsed.token : null;
  } catch {
    return null;
  }
}

/** Returns true when the visitor should leave admin (no session or expired JWT). */
function enforceAdminSession(router: { replace: (href: string) => void }) {
  const live = readSession();
  if (live) return true;

  const storedToken = readStoredToken();
  if (storedToken && isTokenExpired(storedToken)) {
    markSessionExpired();
  }
  clearSession();
  router.replace("/login");
  return false;
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const mounted = useHasMounted();
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!mounted) return;
    enforceAdminSession(router);
  }, [mounted, session, router]);

  // Re-check expiry when the tab becomes active again (covers idle expiry without an API call).
  useEffect(() => {
    if (!mounted) return;
    const onFocus = () => {
      if (document.visibilityState === "hidden") return;
      enforceAdminSession(router);
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [mounted, router]);

  if (!mounted || !session) {
    return (
      <main id="content" className="page">
        <LoadingBlock label="Checking your session" />
      </main>
    );
  }

  return <AdminShell userName={session.userName}>{children}</AdminShell>;
}
