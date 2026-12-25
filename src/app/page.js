"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Beef,
  CakeSlice,
  ChefHat,
  Clock,
  Croissant,
  Leaf,
  Pizza,
  ShieldCheck,
  Timer,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import MenuCard from "@/components/MenuCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, Skeleton } from "@/components/ui/card";
import { publicFetch } from "@/lib/api";
import { MENU_CATEGORIES, formatPrice } from "@/lib/constants";

const CATEGORY_ICONS = {
  "Classic Pizzas": Pizza,
  "Vegetarian Pizzas": Leaf,
  "Meat Lovers": Beef,
  "Specialty/Gourmet Pizzas": ChefHat,
  "Sides & Appetizers": Croissant,
  "Beverages & Desserts": CakeSlice,
};

const WHY_CHOOSE = [
  {
    icon: Timer,
    title: "Hot & Fast",
    text: "Orders go straight to the vendor's oven and out the door, so your pizza arrives bubbling and fresh.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Vendors",
    text: "Every menu item is reviewed and approved by our team before it appears on PizzaHub.",
  },
  {
    icon: Truck,
    title: "Local Favourites",
    text: "Discover neighbourhood pizzerias near you, from classic slices to gourmet specials.",
  },
  {
    icon: UtensilsCrossed,
    title: "Something for Everyone",
    text: "Vegetarian, meat-lovers, sides and desserts — build the whole meal in one order flow.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Browse & Pick",
    text: "Explore approved menu items by category, location and price, then open an item to see vendor details.",
  },
  {
    step: "02",
    title: "Place Your Order",
    text: "Sign in, choose your delivery date and address, add special instructions, and send it to the vendor.",
  },
  {
    step: "03",
    title: "Vendor Confirms",
    text: "The vendor accepts your order and fires up the oven. Track it any time in your customer dashboard.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await publicFetch("/api/menu/featured?limit=6");
        if (!cancelled) setFeatured(data.items || []);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message);
          toast.error("Could not load featured items. Is the server running?");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-orange-600 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              <Clock className="h-3.5 w-3.5" /> Fresh from the oven
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Hot, Fresh Pizza — Delivered to Your Door
            </h1>
            <p className="mt-5 max-w-xl text-lg text-orange-50/90">
              PizzaHub connects you with trusted local vendors. Browse the
              full menu, find your favourites near you, and order in minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/browse">
                <Button
                  size="lg"
                  className="bg-white text-red-700 shadow-lg hover:bg-orange-50"
                >
                  Explore Pizza Menu <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white dark:hover:bg-white/10"
                >
                  Become a Vendor
                </Button>
              </Link>
            </div>
            <dl className="mt-10 flex gap-8 text-sm">
              <div>
                <dt className="text-orange-100/80">Categories</dt>
                <dd className="text-xl font-bold">6</dd>
              </div>
              <div>
                <dt className="text-orange-100/80">Approved items</dt>
                <dd className="text-xl font-bold">{loading ? "…" : featured.length}+ featured</dd>
              </div>
              <div>
                <dt className="text-orange-100/80">Rating</dt>
                <dd className="text-xl font-bold">4.9 / 5</dd>
              </div>
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative mx-auto h-72 w-full max-w-lg sm:h-96"
          >
            <Image
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1100&q=80"
              alt="Fresh Margherita pizza"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 50vw"
              className="rounded-3xl object-cover shadow-2xl"
            />
            <div className="absolute -bottom-4 left-4 rounded-xl bg-white px-4 py-3 text-stone-900 shadow-xl dark:bg-stone-900 dark:text-stone-100">
              <p className="text-xs text-stone-500">Starting from</p>
              <p className="text-lg font-extrabold text-red-600">
                {formatPrice(4.99)}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-orange-600">
              Chef&apos;s picks
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Featured Menu Items
            </h2>
          </div>
          <Link
            href="/browse"
            className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
          >
            View all items <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            Featured items could not be loaded ({loadError}). Start the
            Express server and try again.
          </p>
        ) : featured.length === 0 ? (
          <p className="mt-8 rounded-lg bg-orange-50 px-4 py-6 text-center text-sm text-stone-600 dark:bg-stone-900 dark:text-stone-300">
            No featured items yet. Run the server seed script (
            <code className="font-mono">npm run seed</code> in server/) or
            wait for vendors to add approved items.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-white py-16 dark:bg-stone-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-semibold uppercase tracking-wide text-orange-600">
            Hungry for something specific?
          </p>
          <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight">
            Browse by Category
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {MENU_CATEGORIES.map((category, index) => {
              const Icon = CATEGORY_ICONS[category] || Pizza;
              return (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06, duration: 0.35 }}
                >
                  <Link
                    href={`/browse?category=${encodeURIComponent(category)}`}
                    className="flex h-full flex-col items-center gap-3 rounded-2xl border border-orange-100 bg-[#fff7ec] px-4 py-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-red-200 hover:shadow-md dark:border-stone-800 dark:bg-stone-900"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white">
                      <Icon className="h-7 w-7" />
                    </span>
                    <span className="text-sm font-semibold leading-snug">
                      {category}
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">
          Why Choose PizzaHub?
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07, duration: 0.35 }}
            >
              <Card className="h-full">
                <CardContent className="pt-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-red-600 dark:bg-stone-800">
                    <feature.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
                    {feature.text}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-br from-red-700 to-orange-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">
            How PizzaHub Works
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.35 }}
                className="rounded-2xl bg-white/10 p-6 backdrop-blur"
              >
                <p className="text-4xl font-extrabold text-orange-200">{step.step}</p>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-orange-50/90">{step.text}</p>
              </motion.div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/browse">
              <Button size="lg" className="bg-white text-red-700 hover:bg-orange-50">
                Explore Pizza Menu <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
