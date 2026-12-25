"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Crown, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 14 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950"
      >
        <XCircle className="h-12 w-12" />
      </motion.div>
      <h1 className="mt-8 text-3xl font-extrabold tracking-tight">Payment Cancelled</h1>
      <p className="mt-4 text-stone-500 dark:text-stone-400">
        No worries — nothing was charged and your plan is unchanged. You can
        try again whenever you&apos;re ready.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/vendor/subscription">
          <Button variant="warm">
            <Crown className="mr-2 h-4 w-4" /> Back to Subscription
          </Button>
        </Link>
        <Link href="/dashboard/vendor">
          <Button variant="outline">Vendor Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
