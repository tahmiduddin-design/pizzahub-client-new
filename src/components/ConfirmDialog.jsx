"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Controlled confirmation modal (replaces window.confirm / alert()).
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isConfirming = false,
  onConfirm,
  onCancel,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4"
          onClick={onCancel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md"
          >
            <Card className="p-6 shadow-2xl">
              <h3 className="text-lg font-semibold">{title}</h3>
              {description && (
                <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
                  {description}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="outline" onClick={onCancel} disabled={isConfirming}>
                  {cancelLabel}
                </Button>
                <Button
                  variant="destructive"
                  onClick={onConfirm}
                  disabled={isConfirming}
                >
                  {isConfirming ? "Please wait..." : confirmLabel}
                </Button>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
