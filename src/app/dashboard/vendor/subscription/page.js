"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Crown, Loader2, Star, Infinity as InfinityIcon } from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authFetch } from "@/lib/api";
import { formatDate } from "@/lib/constants";

const FREE_FEATURES = [
  "Up to 3 active menu items",
  "Basic vendor listing",
  "Accept customer orders",
];

const PREMIUM_FEATURES = [
  "Unlimited active menu items",
  "Featured badge on your items",
  "Priority placement in featured sections",
  "Everything in Free",
];

function FeatureList({ items }) {
  return (
    <ul className="mt-5 space-y-2.5 text-sm">
      {items.map((feature) => (
        <li key={feature} className="flex items-start gap-2">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}

export default function VendorSubscriptionPage() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await authFetch("/api/vendor/subscription");
        if (!cancelled) setSubscription(data);
      } catch (err) {
        if (!cancelled) toast.error(err.message || "Could not load your subscription");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleUpgrade() {
    setRedirecting(true);
    try {
      const data = await authFetch(
        "/api/vendor/subscription/checkout-session",
        { method: "POST", body: JSON.stringify({}) },
      );
      if (!data.url) throw new Error("Stripe did not return a checkout URL.");
      // Redirect to Stripe-hosted Checkout. Premium activates via the
      // Stripe webhook on our Express server — not on return here.
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || "Could not start checkout.");
      setRedirecting(false);
    }
  }

  if (loading) return <Spinner label="Loading your subscription..." />;

  const isPremium = subscription?.plan === "premium";
  const priceLabel = `$${((subscription?.priceCents ?? 2000) / 100).toFixed(2)} / 30 days`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Subscription</h1>
        <p className="mt-1 text-sm text-stone-500">
          Upgrade to Premium for unlimited menu items and a featured badge.
          Activation happens securely via Stripe webhook.
        </p>
      </div>

      {isPremium ? (
        <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 dark:border-amber-900 dark:from-amber-950 dark:to-stone-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                <Crown className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-lg font-bold">Premium Active</h2>
                <p className="text-sm text-stone-500">
                  Unlimited items
                  {subscription.subscriptionExpiresAt
                    ? ` · renews coverage until ${formatDate(subscription.subscriptionExpiresAt)}`
                    : ""}
                </p>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-1">
              <Star className="mr-1 h-3.5 w-3.5 fill-current" /> Featured Vendor
            </Badge>
          </div>
          <FeatureList items={PREMIUM_FEATURES} />
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Free</h2>
              <Badge variant="muted">Current plan</Badge>
            </div>
            <p className="mt-2 text-3xl font-extrabold">
              $0 <span className="text-sm font-medium text-stone-400">forever</span>
            </p>
            <FeatureList items={FREE_FEATURES} />
            <Button variant="outline" className="mt-6 w-full" disabled>
              You are on Free
            </Button>
          </Card>

          <Card className="border-orange-200 bg-gradient-to-br from-white to-orange-50 p-6 shadow-lg dark:border-orange-900 dark:from-stone-900 dark:to-stone-900">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Crown className="h-5 w-5 text-orange-600" /> Premium
              </h2>
              <Badge className="bg-gradient-to-r from-red-600 to-orange-600">Best value</Badge>
            </div>
            <p className="mt-2 text-3xl font-extrabold">
              {priceLabel.split(" /")[0]}{" "}
              <span className="text-sm font-medium text-stone-400">/ 30 days</span>
            </p>
            <FeatureList items={PREMIUM_FEATURES} />
            <Button
              variant="warm"
              size="lg"
              className="mt-6 w-full"
              onClick={handleUpgrade}
              disabled={redirecting}
            >
              {redirecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Redirecting to Stripe…
                </>
              ) : (
                <>
                  <InfinityIcon className="mr-2 h-4 w-4" /> Upgrade to Premium
                </>
              )}
            </Button>
            <p className="mt-3 text-center text-xs text-stone-400">
              Secure checkout by Stripe. Premium activates via webhook —
              never from the success redirect alone.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
