"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/StatCard";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatDate, formatPrice } from "@/lib/constants";

export default function CustomerOverviewPage() {
  const { data: session } = useSession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setData(await authFetch("/api/customer/overview"));
      } catch (err) {
        toast.error(err.message || "Could not load your overview");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner label="Loading your overview..." />;

  const stats = data?.stats || { totalOrders: 0, pendingOrders: 0, acceptedOrders: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Welcome{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""}!
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Here&apos;s what&apos;s happening with your PizzaHub orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={ShoppingBag} label="Total Orders" value={stats.totalOrders} index={0} />
        <StatCard icon={Clock} label="Pending Orders" value={stats.pendingOrders} index={1} />
        <StatCard icon={CheckCircle2} label="Accepted Orders" value={stats.acceptedOrders} index={2} />
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
          <Link href="/dashboard/customer/orders" className="text-sm font-medium text-red-600 hover:underline">
            View all orders
          </Link>
        </div>
        {!data?.recentOrders?.length ? (
          <div className="py-10 text-center">
            <p className="text-sm text-stone-500">No orders yet.</p>
            <Link href="/browse" className="mt-4 inline-block">
              <Button variant="warm">Browse the Menu</Button>
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-orange-50 dark:divide-stone-800">
            {data.recentOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{order.itemName}</p>
                  <p className="text-xs text-stone-500">
                    {order.vendorName} · Delivery {formatDate(order.deliveryDate)} ·{" "}
                    {formatPrice(order.price)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
