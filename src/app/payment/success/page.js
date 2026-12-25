"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, Crown, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/Spinner";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 14 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950"
      >
        <CheckCircle2 className="h-12 w-12" />
      </motion.div>
      <h1 className="mt-8 text-3xl font-extrabold tracking-tight">Payment Successful!</h1>
      <p className="mt-4 text-stone-500 dark:text-stone-400">
        Thanks for upgrading. Your Vendor Premium plan is activated by the
        Stripe webhook — it usually applies within a few seconds. If your
        dashboard still shows the free plan, wait a moment and refresh.
      </p>
      {sessionId && (
        <p className="mt-3 break-all text-xs text-stone-400">
          Stripe session: {sessionId}
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/vendor/subscription">
          <Button variant="warm">
            <Crown className="mr-2 h-4 w-4" /> View My Subscription
          </Button>
        </Link>
        <Link href="/dashboard/vendor">
          <Button variant="outline">
            <LayoutDashboard className="mr-2 h-4 w-4" /> Vendor Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<Spinner label="Confirming your payment..." />}>
      <SuccessContent />
    </Suspense>
  );
}
