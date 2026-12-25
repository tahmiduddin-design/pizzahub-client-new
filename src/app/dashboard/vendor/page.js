"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Crown,
  ListOrdered,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/StatCard";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatDate, formatPrice } from "@/lib/constants";

export default function VendorOverviewPage() {
  const { data: session } = useSession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setData(await authFetch("/api/vendor/overview"));
      } catch (err) {
        toast.error(err.message || "Could not load your overview");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner label="Loading your overview..." />;

  const stats = data?.stats || {};
  const isPremium = data?.plan === "premium";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Vendor Overview
            {session?.user?.name ? ` — ${session.user.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Your menu, orders and subscription at a glance.
          </p>
        </div>
        <Badge variant={isPremium ? "default" : "muted"} className="gap-1 px-3 py-1 text-sm">
          <Crown className="h-4 w-4" />
          {isPremium ? "Premium" : "Free"} plan
          {data?.plan && !isPremium && data.maxActiveItems
            ? ` · ${stats.activeItems ?? 0}/${data.maxActiveItems} active items`
            : ""}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={UtensilsCrossed} label="Total Menu Items" value={stats.totalItems ?? 0} index={0} />
        <StatCard icon={CheckCircle2} label="Approved Items" value={stats.approvedItems ?? 0} index={1} />
        <StatCard icon={Clock} label="Pending Approval" value={stats.pendingItems ?? 0} index={2} />
        <StatCard icon={ShoppingBag} label="Total Orders Received" value={stats.totalOrders ?? 0} index={3} />
        <StatCard icon={ListOrdered} label="Pending Orders" value={stats.pendingOrders ?? 0} index={4} />
        <StatCard
          icon={Crown}
          label="Subscription"
          value={isPremium ? "Premium" : "Free"}
          sub={
            isPremium && data.subscriptionExpiresAt
              ? `until ${formatDate(data.subscriptionExpiresAt)}`
              : "upgrade for unlimited items"
          }
          index={5}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/vendor/menu-items/add">
          <Button variant="warm" className="w-full">Add a Menu Item</Button>
        </Link>
        <Link href="/dashboard/vendor/subscription">
          <Button variant="outline" className="w-full">Manage Subscription</Button>
        </Link>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Latest Customer Orders</h2>
          <Link href="/dashboard/vendor/orders" className="text-sm font-medium text-red-600 hover:underline">
            View all orders
          </Link>
        </div>
        {!data?.recentOrders?.length ? (
          <p className="py-8 text-center text-sm text-stone-500">
            No orders received yet. Approved items will start attracting customers.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-orange-50 dark:divide-stone-800">
            {data.recentOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{order.itemName}</p>
                  <p className="text-xs text-stone-500">
                    {order.customerName} · {formatPrice(order.price)} ·{" "}
                    {formatDate(order.deliveryDate)}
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
