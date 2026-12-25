"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Crown,
  Home,
  LayoutDashboard,
  ListOrdered,
  Pizza,
  PlusCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/constants";
import Spinner from "./Spinner";
import { cn } from "@/lib/utils";

const NAV_BY_ROLE = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: Settings },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/vendor/menu-items", label: "My Menu Items", icon: UtensilsCrossed },
    { href: "/dashboard/vendor/menu-items/add", label: "Add Menu Item", icon: PlusCircle },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ListOrdered },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/items", label: "Manage Menu Items", icon: Pizza },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Wallet },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: Settings },
  ],
};

// Guards dashboard sections by session + role, and renders the sidebar
// layout. Logged-out users go to Sign In; users in the wrong dashboard
// are sent to their own.
export default function DashboardGuard({ role, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(
        `/sign-in?redirect=${encodeURIComponent(pathname)}`,
      );
      return;
    }
    if (user.role !== role) {
      toast.error("That dashboard belongs to another role.");
      router.replace(dashboardPathForRole(user.role));
    }
  }, [isPending, user, role, pathname, router]);

  if (isPending || !user || user.role !== role) {
    return <Spinner label="Checking your session..." />;
  }

  const links = NAV_BY_ROLE[role] || NAV_BY_ROLE.customer;
  const isActive = (href) =>
    href === dashboardPathForRole(role)
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="shrink-0 lg:w-64">
        <div className="rounded-xl border border-orange-100 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center gap-3 px-2">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name || "Profile"}
                className="h-11 w-11 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 font-semibold text-white">
                {(user.name || user.email || "P")[0].toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-stone-500">{user.email}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium capitalize text-orange-600">
                {role === "admin" && <ShieldCheck className="h-3.5 w-3.5" />}
                {role}
                {user.subscriptionPlan === "premium" ? " · Premium" : ""}
              </p>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href + label}
                href={href}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive(href)
                    ? "bg-gradient-to-r from-red-600 to-orange-600 text-white shadow"
                    : "text-stone-700 hover:bg-orange-50 dark:text-stone-300 dark:hover:bg-stone-800",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            ))}
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-orange-50 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              <Home className="h-4 w-4 shrink-0" /> Back to Home
            </Link>
          </nav>
        </div>
      </aside>

      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
