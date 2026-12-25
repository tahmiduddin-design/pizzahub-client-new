"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { formatDate } from "@/lib/constants";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await authFetch("/api/admin/transactions");
        setTransactions(data.transactions || []);
      } catch (err) {
        toast.error(err.message || "Could not load transactions");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner label="Loading transactions..." />;

  const totalCents = transactions
    .filter((t) => t.status === "paid" || t.status === "completed")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Wallet className="h-6 w-6 text-red-600" /> Transactions
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Read-only record of Stripe Premium subscription payments
          (written by the webhook). Total collected:{" "}
          <strong>${(totalCents / 100).toFixed(2)}</strong>
        </p>
      </div>

      {transactions.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <Wallet className="h-10 w-10 text-orange-500" />
          <p className="mt-4 font-medium">No transactions yet</p>
          <p className="mt-1 text-sm text-stone-500">
            Premium checkouts completed through Stripe will appear here.
          </p>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-orange-100 bg-orange-50/60 dark:border-stone-800 dark:bg-stone-800/60">
              <tr>
                <th className="px-4 py-3 font-semibold">Vendor</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Stripe Session</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-orange-50 last:border-0 dark:border-stone-800">
                  <td className="px-4 py-3">
                    <p className="font-medium">{t.userName || "—"}</p>
                    <p className="text-xs text-stone-500">{t.userEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="warm" className="capitalize">{t.plan}</Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${(Number(t.amount || 0) / 100).toFixed(2)}{" "}
                    <span className="text-xs uppercase text-stone-400">{t.currency}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-stone-500">{formatDate(t.createdAt)}</td>
                  <td className="max-w-44 truncate px-4 py-3 text-xs text-stone-400" title={t.stripeSessionId || ""}>
                    {t.stripeSessionId || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
