"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MenuItemForm from "@/components/vendor/MenuItemForm";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";

export default function AddMenuItemPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(values) {
    setSubmitting(true);
    try {
      await authFetch("/api/vendor/menu-items", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success("Menu item submitted for approval!");
      router.push("/dashboard/vendor/menu-items");
    } catch (err) {
      toast.error(err.message || "Could not add this item.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Add Menu Item</h1>
        <p className="mt-1 text-sm text-stone-500">
          New items start as <strong>pending</strong> and appear in the public
          menu after an admin approves them. On the free plan you can have up
          to 3 active items; Premium removes the limit.
        </p>
      </div>
      <Card className="p-6">
        <MenuItemForm
          submitLabel="Add Menu Item"
          submitting={submitting}
          onSubmit={handleSubmit}
        />
      </Card>
    </div>
  );
}
