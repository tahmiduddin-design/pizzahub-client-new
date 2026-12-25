"use client";
export const dynamic = "force-dynamic";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import MenuCard from "@/components/MenuCard";
import Spinner from "@/components/Spinner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, Skeleton } from "@/components/ui/card";
import { publicFetch } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/constants";

const selectClass =
  "flex h-10 w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-900";

function BrowseContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [items, setItems] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState("All");
  const [sort, setSort] = useState("latest");

  useEffect(() => {
    (async () => {
      try {
        const data = await publicFetch("/api/menu/locations");
        setLocations(data.locations || []);
      } catch {
        // Location filter is a nice-to-have; browse still works without it.
      }
    })();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ sort });
        if (search.trim()) params.set("search", search.trim());
        if (category !== "All") params.set("category", category);
        if (location !== "All") params.set("location", location);
        const data = await publicFetch(`/api/menu?${params.toString()}`);
        if (!cancelled) setItems(data.items || []);
      } catch (err) {
        if (!cancelled) {
          setItems([]);
          toast.error(err.message || "Could not load the menu");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, category, location, sort]);

  const resultCount = useMemo(() => items.length, [items]);

  function clearFilters() {
    setSearch("");
    setCategory("All");
    setLocation("All");
    setSort("latest");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Browse Menu</h1>
      <p className="mt-2 text-stone-500 dark:text-stone-400">
        Every item below is approved by PizzaHub and ready to order.
      </p>

      <Card className="mt-8 p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search by name</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <Input
                id="search"
                placeholder="e.g. Margherita"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              className={selectClass}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {MENU_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <select
              id="location"
              className={selectClass}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="All">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sort">Sort by price</Label>
            <select
              id="sort"
              className={selectClass}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="latest">Latest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>
      </Card>

      <p className="mt-6 text-sm text-stone-500 dark:text-stone-400">
        {loading ? "Searching…" : `${resultCount} item${resultCount === 1 ? "" : "s"} found`}
      </p>

      {loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-orange-200 bg-white px-4 py-16 text-center dark:border-stone-700 dark:bg-stone-900">
          <SearchX className="h-10 w-10 text-orange-500" />
          <h2 className="mt-4 text-lg font-semibold">No items match your filters</h2>
          <p className="mt-1 max-w-md text-sm text-stone-500 dark:text-stone-400">
            Try a different search term, category or location — or clear the
            filters to see the full menu.
          </p>
          <Button variant="warm" className="mt-6" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<Spinner label="Loading menu..." />}>
      <BrowseContent />
    </Suspense>
  );
}
