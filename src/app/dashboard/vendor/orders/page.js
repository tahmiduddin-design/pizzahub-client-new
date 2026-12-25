"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check, ListOrdered, X } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/constants";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      const data = await authFetch("/api/vendor/orders");
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message || "Could not load customer orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await authFetch("/api/vendor/orders");
        if (!cancelled) setOrders(data.orders || []);
      } catch (err) {
        if (!cancelled) toast.error(err.message || "Could not load customer orders");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleStatus(order, status) {
    setProcessingId(order.id);
    try {
      await authFetch(`/api/vendor/orders/${order.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "accepted" ? "Order accepted — fire up the oven!" : "Order rejected.",
      );
      await loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not update this order.");
    } finally {
      setProcessingId(null);
    }
  }

  if (loading) return <Spinner label="Loading customer orders..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Customer Orders</h1>
        <p className="mt-1 text-sm text-stone-500">
          Accept or reject each pending order once. Decisions can&apos;t be reversed.
        </p>
      </div>

      {orders.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <ListOrdered className="h-10 w-10 text-orange-500" />
          <p className="mt-4 font-medium">No orders received yet</p>
          <p className="mt-1 text-sm text-stone-500">
            Orders for your approved items will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                {order.itemImage && (
                  <Image
                    src={order.itemImage}
                    alt={order.itemName}
                    width={112}
                    height={112}
                    className="h-28 w-full rounded-lg object-cover sm:w-28"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="font-semibold">{order.itemName}</h2>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-sm text-stone-500">
                    {order.customerName} ({order.customerEmail}) ·{" "}
                    {formatPrice(order.price)} · Delivery {formatDate(order.deliveryDate)}
                  </p>
                  <p className="mt-2 text-sm text-stone-500">
                    <span className="font-medium text-stone-600 dark:text-stone-300">Deliver to:</span>{" "}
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

                  {order.status === "pending" && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="warm"
                        disabled={processingId === order.id}
                        onClick={() => handleStatus(order, "accepted")}
                      >
                        <Check className="mr-1 h-4 w-4" /> Accept Order
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950"
                        disabled={processingId === order.id}
                        onClick={() => handleStatus(order, "rejected")}
                      >
                        <X className="mr-1 h-4 w-4" /> Reject Order
                      </Button>
                      {processingId === order.id && (
                        <span className="self-center text-sm text-stone-400">Processing…</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
