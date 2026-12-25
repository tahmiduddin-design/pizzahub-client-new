"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, Pizza, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/constants";

export default function MenuCard({ item }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      className="group overflow-hidden rounded-xl border border-orange-100 bg-white shadow-sm transition-shadow hover:shadow-lg dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="relative h-48 overflow-hidden">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-orange-100 dark:bg-stone-800">
            <Pizza className="h-16 w-16 text-orange-400" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          <Badge variant="warm">{item.category}</Badge>
          {item.featured && (
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-600">
              <Star className="mr-1 h-3 w-3 fill-current" /> Featured
            </Badge>
          )}
        </div>
        <span className="absolute bottom-3 right-3 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white shadow">
          {formatPrice(item.price)}
        </span>
      </div>

      <div className="p-4">
        <h3 className="truncate text-lg font-semibold">{item.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-stone-500 dark:text-stone-400">
          {item.description}
        </p>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-stone-500 dark:text-stone-400">
            <MapPin className="h-4 w-4 text-red-600" /> {item.location || "—"}
          </span>
          <span className="truncate text-stone-500 dark:text-stone-400">
            by {item.vendorName || "PizzaHub vendor"}
          </span>
        </div>
        <Link
          href={`/menu/${item.id}`}
          className="mt-4 flex h-10 items-center justify-center rounded-md bg-gradient-to-r from-red-600 to-orange-600 text-sm font-medium text-white transition hover:from-red-700 hover:to-orange-700"
        >
          View Details
        </Link>
      </div>
    </motion.article>
  );
}
