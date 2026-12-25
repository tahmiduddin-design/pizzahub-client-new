"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Pizza,
  Settings,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { signOut, useSession } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/constants";
import ThemeToggle from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse Menu" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    function onClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // Close menus on navigation (React's adjust-state-during-render pattern).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
    setProfileOpen(false);
  }

  async function handleLogout() {
    await signOut();
    toast.success("Signed out. See you soon!");
    router.push("/");
    router.refresh();
  }

  const dashboardPath = user ? dashboardPathForRole(user.role) : "/sign-in";

  return (
    <header className="sticky top-0 z-50 border-b border-orange-100 bg-[#fff7ec]/90 backdrop-blur dark:border-stone-800 dark:bg-[#12100e]/90">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white">
            <Pizza className="h-5 w-5" />
          </span>
          <span>
            Pizza<span className="text-red-600">Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-red-600",
                pathname === link.href
                  ? "text-red-600"
                  : "text-stone-700 dark:text-stone-300",
              )}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href={dashboardPath}
              className={cn(
                "text-sm font-medium transition-colors hover:text-red-600",
                pathname.startsWith("/dashboard")
                  ? "text-red-600"
                  : "text-stone-700 dark:text-stone-300",
              )}
            >
              Dashboard
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!isPending && !user && (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/sign-in"
                className="hidden h-9 items-center rounded-md px-3 text-sm font-medium transition-colors hover:bg-orange-100 sm:inline-flex dark:hover:bg-stone-800"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-9 items-center rounded-md bg-gradient-to-r from-red-600 to-orange-600 px-3 text-sm font-medium text-white shadow transition hover:from-red-700 hover:to-orange-700"
              >
                Sign Up
              </Link>
            </div>
          )}

          {user && (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full p-1 transition hover:bg-orange-100 dark:hover:bg-stone-800"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name || "Profile"}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 font-semibold text-white">
                    {(user.name || user.email || "P")[0].toUpperCase()}
                  </span>
                )}
                <span className="hidden max-w-28 truncate text-sm font-medium lg:block">
                  {user.name || user.email}
                </span>
                <ChevronDown className="h-4 w-4 text-stone-500" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-orange-100 bg-white shadow-xl dark:border-stone-700 dark:bg-stone-900"
                    role="menu"
                  >
                    <div className="border-b border-orange-100 px-4 py-3 dark:border-stone-800">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-stone-500">{user.email}</p>
                      <p className="mt-1 text-xs capitalize text-orange-600">
                        {user.role}
                        {user.subscriptionPlan === "premium" ? " · Premium" : ""}
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        href={dashboardPath}
                        className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-orange-50 dark:hover:bg-stone-800"
                        role="menuitem"
                      >
                        <LayoutDashboard className="h-4 w-4" /> Dashboard
                      </Link>
                      <Link
                        href={`${dashboardPath}/profile`}
                        className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-orange-50 dark:hover:bg-stone-800"
                        role="menuitem"
                      >
                        <Settings className="h-4 w-4" /> Profile Settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                        role="menuitem"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-orange-100 dark:border-stone-800 md:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {PUBLIC_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-orange-50 dark:hover:bg-stone-800"
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link
                    href={dashboardPath}
                    className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-orange-50 dark:hover:bg-stone-800"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href={`${dashboardPath}/profile`}
                    className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-orange-50 dark:hover:bg-stone-800"
                  >
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/sign-in"
                    className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-orange-50 dark:hover:bg-stone-800"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sign-up"
                    className="block rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
