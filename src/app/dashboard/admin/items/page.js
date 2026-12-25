"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check, Pizza, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/input";
import { authFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/constants";

const selectClass =
  "flex h-10 w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-900";

export default function AdminMenuItemsPage() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      const data = await authFetch(`/api/admin/menu-items?${params.toString()}`);
      setItems(data.items || []);
    } catch (err) {
      toast.error(err.message || "Could not load menu items");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "all") params.set("status", statusFilter);
        const data = await authFetch(`/api/admin/menu-items?${params.toString()}`);
        if (!cancelled) setItems(data.items || []);
      } catch (err) {
        if (!cancelled) toast.error(err.message || "Could not load menu items");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  async function handleStatus(item, status) {
    setProcessingId(item.id);
    try {
      await authFetch(`/api/admin/menu-items/${item.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "approved"
          ? `“${item.name}” approved and now public.`
          : `“${item.name}” rejected.`,
      );
      await loadItems();
    } catch (err) {
      toast.error(err.message || "Could not update this item.");
    } finally {
      setProcessingId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authFetch(`/api/admin/menu-items/${deleteTarget.id}`, {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Manage Menu Items</h1>
        <p className="mt-1 text-sm text-stone-500">
          Approve or reject vendor submissions. Only approved, active items
          appear in the public menu.
        </p>
      </div>

      <Card className="flex max-w-sm flex-col gap-2 p-4">
        <Label htmlFor="statusFilter">Filter by status</Label>
        <select
          id="statusFilter"
          className={selectClass}
          value={statusFilter}
          onChange={(e) => {
            setLoading(true);
            setStatusFilter(e.target.value);
          }}
        >
          <option value="pending">Pending review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All items</option>
        </select>
      </Card>

      {loading ? (
        <Spinner label="Loading menu items..." />
      ) : items.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <Pizza className="h-10 w-10 text-orange-500" />
          <p className="mt-4 font-medium">No items with this status</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={160}
                    height={120}
                    className="h-32 w-full rounded-lg object-cover sm:w-40"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{item.name}</h2>
                    <StatusBadge status={item.status} />
                    <Badge variant="warm">{item.category}</Badge>
                    <Badge variant={item.isActive ? "success" : "muted"}>
                      {item.isActive ? "Active" : "Inactive"}
                    </Badge>
                    {item.featured && <Badge variant="outline">Featured</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-stone-500">{item.description}</p>
                  <p className="mt-2 text-sm text-stone-500">
                    {item.vendorName} ({item.vendorEmail}) · {item.location} ·{" "}
                    <span className="font-semibold text-red-600">{formatPrice(item.price)}</span>
                  </p>
                  <p className="mt-1 text-xs text-stone-400">
                    Submitted {formatDate(item.createdAt)}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.status !== "approved" && (
                      <Button
                        size="sm"
                        variant="warm"
                        disabled={processingId === item.id}
                        onClick={() => handleStatus(item, "approved")}
                      >
                        <Check className="mr-1 h-4 w-4" /> Approve
                      </Button>
                    )}
                    {item.status !== "rejected" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
                        disabled={processingId === item.id}
                        onClick={() => handleStatus(item, "rejected")}
                      >
                        <X className="mr-1 h-4 w-4" /> Reject
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="mr-1 h-4 w-4" /> Delete
                    </Button>
                    {processingId === item.id && (
                      <span className="self-center text-sm text-stone-400">Saving…</span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this menu item?"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” by ${deleteTarget.vendorName} will be permanently deleted.`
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
