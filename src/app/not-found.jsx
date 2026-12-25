"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <motion.div
        initial={{ rotate: -10, scale: 0.8, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 14 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-lg"
      >
        <Pizza className="h-12 w-12" />
      </motion.div>
      <h1 className="mt-8 text-5xl font-extrabold tracking-tight">
        404 — Slice Not Found
      </h1>
      <p className="mt-4 text-stone-500 dark:text-stone-400">
        Oops! The page you are looking for has been eaten, or never left the
        oven. Let&apos;s get you back to something delicious.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="warm" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Button>
        </Link>
        <Link href="/browse">
          <Button variant="outline">Browse Menu</Button>
        </Link>
      </div>
    </div>
  );
}
