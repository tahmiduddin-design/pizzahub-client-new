"use client";

import { useEffect, useState } from "react";
import { Ban, Clock, ShieldCheck, ShoppingBag, Users, UtensilsCrossed, Wallet } from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/StatCard";
import Spinner from "@/components/Spinner";
import { authFetch } from "@/lib/api";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await authFetch("/api/admin/overview");
        setStats(data.stats);
      } catch (err) {
        toast.error(err.message || "Could not load the admin overview");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner label="Loading admin overview..." />;

  const s = stats || {};
  const revenue = `$${((s.revenueCents ?? 0) / 100).toFixed(2)}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Admin Overview</h1>
        <p className="mt-1 text-sm text-stone-500">
          Platform activity across users, menu items, orders and payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Users} label="Total Users" value={s.totalUsers ?? 0} sub={`${s.totalCustomers ?? 0} customers · ${s.totalVendors ?? 0} vendors · ${s.totalAdmins ?? 0} admins`} index={0} />
        <StatCard icon={Ban} label="Blocked Users" value={s.blockedUsers ?? 0} index={1} />
        <StatCard icon={UtensilsCrossed} label="Menu Items" value={s.totalItems ?? 0} sub={`${s.pendingItems ?? 0} pending approval`} index={2} />
        <StatCard icon={Clock} label="Items Pending Approval" value={s.pendingItems ?? 0} index={3} />
        <StatCard icon={ShoppingBag} label="Total Orders" value={s.totalOrders ?? 0} sub={`${s.pendingOrders ?? 0} pending`} index={4} />
        <StatCard icon={Wallet} label="Premium Revenue" value={revenue} sub="Stripe subscription payments" index={5} />
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-orange-50 px-4 py-3 text-sm text-orange-800 dark:bg-stone-900 dark:text-orange-200">
        <ShieldCheck className="h-5 w-5 shrink-0" />
        <span>
          Next up: review pending menu items in Manage Menu Items, and keep
          the marketplace safe in Manage Users.
        </span>
      </div>
    </div>
  );
}
