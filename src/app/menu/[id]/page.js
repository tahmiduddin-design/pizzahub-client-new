"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  CalendarDays,
  MapPin,
  MessageSquareText,
  Pizza,
  ShieldAlert,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import Spinner from "@/components/Spinner";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { authFetch, publicFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatPrice, dashboardPathForRole } from "@/lib/constants";

export default function MenuItemDetailsPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Private page: logged-out users are sent to Sign In (with a
  // redirect back to this item after login).
  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(`/menu/${id}`)}`);
    }
  }, [isPending, user, id, router]);

  useEffect(() => {
    (async () => {
      try {
        const data = await publicFetch(`/api/menu/${id}`);
        setItem(data.item);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const today = new Date().toISOString().slice(0, 10);
  const isOwnItem = Boolean(user && item && String(item.vendorId) === String(user.id));
  const isAdmin = user?.role === "admin";
  const isVendor = user?.role === "vendor";
  const canOrder = Boolean(user && item && !isOwnItem && !isAdmin && !isVendor);

  async function handleOrder(event) {
    event.preventDefault();
    if (!deliveryDate) {
      toast.error("Please choose a delivery date.");
      return;
    }
    if (!deliveryAddress.trim()) {
      toast.error("Please enter a delivery address.");
      return;
    }
    setSubmitting(true);
    try {
      await authFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          itemId: item.id,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          specialInstructions: specialInstructions.trim(),
        }),
      });
      toast.success("Order placed! The vendor will confirm it shortly.");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err.message || "Could not place the order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending || loading) {
    return <Spinner label="Loading item details..." />;
  }
  if (!user) {
    return <Spinner label="Redirecting to Sign In..." />;
  }
  if (notFound || !item) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Pizza className="mx-auto h-14 w-14 text-orange-500" />
        <h1 className="mt-4 text-2xl font-bold">Item not found</h1>
        <p className="mt-2 text-sm text-stone-500">
          This item is unavailable — it may have been removed or is still
          waiting for approval.
        </p>
        <Link href="/browse" className="mt-6 inline-block">
          <Button variant="warm">Back to Browse Menu</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/browse" className="text-sm font-medium text-red-600 hover:underline">
        ← Back to Browse Menu
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="relative h-80 overflow-hidden rounded-2xl shadow-lg sm:h-96">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-orange-100 dark:bg-stone-800">
                <Pizza className="h-24 w-24 text-orange-400" />
              </div>
            )}
            {item.featured && (
              <Badge className="absolute left-4 top-4 bg-gradient-to-r from-amber-500 to-orange-600">
                <Star className="mr-1 h-3 w-3 fill-current" /> Featured
              </Badge>
            )}
          </div>

          <Card className="mt-6 p-5">
            <h2 className="font-semibold">Vendor Information</h2>
            <div className="mt-3 flex items-center gap-3">
              {item.vendorImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.vendorImage}
                  alt={item.vendorName}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 font-semibold text-white">
                  {(item.vendorName || "V")[0].toUpperCase()}
                </span>
              )}
              <div>
                <p className="font-medium">{item.vendorName || "PizzaHub vendor"}</p>
                <p className="text-sm text-stone-500">{item.vendorEmail}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs capitalize text-orange-600">
                  {item.vendorPlan === "premium" ? "Premium vendor" : "Vendor"}
                  <StatusBadge status="approved" /> approved seller
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warm">{item.category}</Badge>
            <span className="flex items-center gap-1 text-sm text-stone-500">
              <MapPin className="h-4 w-4 text-red-600" /> {item.location}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{item.name}</h1>
          <p className="mt-2 text-2xl font-bold text-red-600">{formatPrice(item.price)}</p>
          <p className="mt-4 leading-relaxed text-stone-600 dark:text-stone-300">
            {item.description || "No description provided by the vendor."}
          </p>

          {isOwnItem ? (
            <div className="mt-8 flex gap-3 rounded-xl bg-orange-50 p-4 text-sm text-orange-800 dark:bg-stone-900 dark:text-orange-200">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <p>
                This is your own menu item, so you can&apos;t order it. Head
                to your{" "}
                <Link href={dashboardPathForRole(user.role)} className="font-semibold underline">
                  vendor dashboard
                </Link>{" "}
                to manage it.
              </p>
            </div>
          ) : isAdmin ? (
            <div className="mt-8 flex gap-3 rounded-xl bg-orange-50 p-4 text-sm text-orange-800 dark:bg-stone-900 dark:text-orange-200">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <p>Admins cannot place orders on PizzaHub.</p>
            </div>
          ) : isVendor ? (
            <div className="mt-8 flex gap-3 rounded-xl bg-orange-50 p-4 text-sm text-orange-800 dark:bg-stone-900 dark:text-orange-200">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <p>
                Only customers can place orders. Your vendor account can
                browse items, but ordering is reserved for customer accounts.
              </p>
            </div>
          ) : (
            <Card className="mt-8 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Truck className="h-5 w-5 text-red-600" /> Order This Item
              </h2>
              <form onSubmit={handleOrder} className="mt-5 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="deliveryDate">
                    <CalendarDays className="mr-1 inline h-4 w-4" /> Delivery Date
                  </Label>
                  <Input
                    id="deliveryDate"
                    type="date"
                    min={today}
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryAddress">
                    <Truck className="mr-1 inline h-4 w-4" /> Delivery Address
                  </Label>
                  <Input
                    id="deliveryAddress"
                    placeholder="House / street / area — where should we deliver?"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialInstructions">
                    <MessageSquareText className="mr-1 inline h-4 w-4" /> Special Instructions{" "}
                    <span className="text-stone-400">(optional)</span>
                  </Label>
                  <textarea
                    id="specialInstructions"
                    rows={3}
                    placeholder="Extra spicy, no onions, ring the bell twice…"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="flex w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-900"
                  />
                </div>
                <Button type="submit" variant="warm" size="lg" className="w-full" disabled={submitting}>
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  {submitting ? "Placing order..." : `Place Order · ${formatPrice(item.price)}`}
                </Button>
                <p className="text-center text-xs text-stone-500">
                  One active order per item per delivery date. The vendor
                  confirms pending orders from their dashboard.
                </p>
              </form>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}
