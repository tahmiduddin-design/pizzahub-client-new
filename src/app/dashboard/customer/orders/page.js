"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ShoppingBag, XCircle } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/constants";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const data = await authFetch("/api/orders/my");
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message || "Could not load your orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await authFetch("/api/orders/my");
        if (!cancelled) setOrders(data.orders || []);
      } catch (err) {
        if (!cancelled) toast.error(err.message || "Could not load your orders");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await authFetch(`/api/orders/${cancelTarget.id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({}),
      });
      toast.success("Order cancelled.");
      setCancelTarget(null);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not cancel this order.");
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <Spinner label="Loading your orders..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">My Orders</h1>
        <p className="mt-1 text-sm text-stone-500">
          Pending orders can be cancelled. Once a vendor accepts, the oven
          is already on — talk to them about changes.
        </p>
      </div>

      {orders.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <ShoppingBag className="h-10 w-10 text-orange-500" />
          <p className="mt-4 font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-stone-500">
            Your placed orders will show up here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                {order.itemImage ? (
                  <Image
                    src={order.itemImage}
                    alt={order.itemName}
                    width={112}
                    height={112}
                    className="h-28 w-full rounded-lg object-cover sm:w-28"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="font-semibold">{order.itemName}</h2>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-sm text-stone-500">
                    {order.vendorName} · {formatPrice(order.price)} · Delivery{" "}
                    {formatDate(order.deliveryDate)}
                  </p>
                  <p className="mt-2 text-sm text-stone-500">
                    <span className="font-medium text-stone-600 dark:text-stone-300">Address:</span>{" "}
                    {order.deliveryAddress}
                  </p>
                  {order.specialInstructions && (
                    <p className="mt-1 text-sm italic text-stone-500">
                      “{order.specialInstructions}”
                    </p>
                  )}
                  <p className="mt-2 text-xs text-stone-400">
                    Ordered {formatDate(order.createdAt)}
                  </p>
                </div>
                {order.status === "pending" && (
                  <div className="shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
                      onClick={() => setCancelTarget(order)}
                    >
                      <XCircle className="mr-1 h-4 w-4" /> Cancel Order
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this order?"
        description={
          cancelTarget
            ? `“${cancelTarget.itemName}” for ${formatDate(cancelTarget.deliveryDate)} will be cancelled. The vendor will no longer see it as pending.`
            : ""
        }
        confirmLabel="Yes, Cancel Order"
        isConfirming={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
