"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, Pencil, PlusCircle, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import MenuItemForm from "@/components/vendor/MenuItemForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { formatPrice } from "@/lib/constants";

export default function VendorMenuItemsPage() {
  const [items, setItems] = useState([]);
  const [plan, setPlan] = useState("free");
  const [maxActiveItems, setMaxActiveItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const loadItems = useCallback(async () => {
    try {
      const data = await authFetch("/api/vendor/menu-items");
      setItems(data.items || []);
      setPlan(data.plan || "free");
      setMaxActiveItems(data.maxActiveItems ?? null);
    } catch (err) {
      toast.error(err.message || "Could not load your menu items");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await authFetch("/api/vendor/menu-items");
        if (!cancelled) {
          setItems(data.items || []);
          setPlan(data.plan || "free");
          setMaxActiveItems(data.maxActiveItems ?? null);
        }
      } catch (err) {
        if (!cancelled) toast.error(err.message || "Could not load your menu items");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleToggleActive(item) {
    setTogglingId(item.id);
    try {
      await authFetch(`/api/vendor/menu-items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      toast.success(item.isActive ? "Item deactivated." : "Item activated.");
      await loadItems();
    } catch (err) {
      toast.error(err.message || "Could not update this item.");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleEditSubmit(values) {
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      await authFetch(`/api/vendor/menu-items/${editingItem.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      toast.success("Menu item updated!");
      setEditingItem(null);
      await loadItems();
    } catch (err) {
      toast.error(err.message || "Could not update this item.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authFetch(`/api/vendor/menu-items/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success("Menu item deleted.");
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      toast.error(err.message || "Could not delete this item.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <Spinner label="Loading your menu items..." />;

  const activeCount = items.filter(
    (i) => i.isActive && (i.status === "pending" || i.status === "approved"),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Menu Items</h1>
          <p className="mt-1 text-sm text-stone-500">
            {plan === "premium"
              ? "Premium: unlimited active items with a featured badge."
              : `Free plan: ${activeCount}/${maxActiveItems ?? 3} active items used.`}
          </p>
        </div>
        <Link href="/dashboard/vendor/menu-items/add">
          <Button variant="warm">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Menu Item
          </Button>
        </Link>
      </div>

      {plan !== "premium" && activeCount >= (maxActiveItems ?? 3) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          <span className="flex items-center gap-2">
            <Crown className="h-4 w-4" />
            You&apos;ve reached the free-plan limit. Upgrade for unlimited items.
          </span>
          <Link href="/dashboard/vendor/subscription" className="font-semibold underline">
            Upgrade to Premium
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <p className="font-medium">No menu items yet</p>
          <p className="mt-1 text-sm text-stone-500">
            Add your first pizza and send it for approval.
          </p>
          <Link href="/dashboard/vendor/menu-items/add" className="mt-5">
            <Button variant="warm">Add Menu Item</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="relative h-40">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                )}
                <div className="absolute left-3 top-3 flex gap-1">
                  <StatusBadge status={item.status} />
                  {item.featured && (
                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-600">
                      <Star className="mr-1 h-3 w-3 fill-current" /> Featured
                    </Badge>
                  )}
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold">{item.name}</h2>
                  <span className="font-bold text-red-600">{formatPrice(item.price)}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-stone-500">{item.description}</p>
                <p className="mt-2 text-xs text-stone-400">
                  {item.category} · {item.location} ·{" "}
                  {item.isActive ? "Active" : "Inactive"}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditingItem(item)}>
                    <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={togglingId === item.id}
                    onClick={() => handleToggleActive(item)}
                  >
                    {item.isActive ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit modal */}
      <AnimatePresence>
        {editingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/50 px-4 py-8"
            onClick={() => setEditingItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl"
            >
              <Card className="p-6 shadow-2xl">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Edit Menu Item</h2>
                  <Button variant="ghost" size="icon" onClick={() => setEditingItem(null)} aria-label="Close">
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <MenuItemForm
                  key={editingItem.id}
                  initialItem={editingItem}
                  submitLabel="Save Changes"
                  submitting={savingEdit}
                  onSubmit={handleEditSubmit}
                />
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this menu item?"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” will be permanently removed from your menu.`
            : ""
        }
        confirmLabel="Yes, Delete"
        isConfirming={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
