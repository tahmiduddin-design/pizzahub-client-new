"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/constants";
import Spinner from "@/components/Spinner";

// /dashboard sends each signed-in user to their role dashboard.
export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/sign-in?redirect=/dashboard");
      return;
    }
    // Blocked users are rejected by the Express APIs; bounce them home
    // with their session still intact so they can contact support.
    router.replace(dashboardPathForRole(session.user.role));
  }, [isPending, session, router]);

  return <Spinner label="Opening your dashboard..." />;
}
