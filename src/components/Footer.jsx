import Link from "next/link";
import { Mail, MapPin, Phone, Pizza } from "lucide-react";

// Brand icons are no longer shipped with lucide-react, so the social
// marks are small inline SVGs.
function FacebookIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z" />
    </svg>
  );
}

function InstagramIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z" />
    </svg>
  );
}

// Inline SVG for the current X logo (lucide has no brand X icon).
function XLogo({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIALS = [
  { label: "Facebook", href: "https://facebook.com", Icon: FacebookIcon },
  { label: "Instagram", href: "https://instagram.com", Icon: InstagramIcon },
  { label: "YouTube", href: "https://youtube.com", Icon: YoutubeIcon },
];

export default function Footer() {
  return (
    <footer className="border-t border-orange-100 bg-white dark:border-stone-800 dark:bg-stone-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white">
              <Pizza className="h-5 w-5" />
            </span>
            <span>
              Pizza<span className="text-red-600">Hub</span>
            </span>
          </Link>
          <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
            Fresh, hot and made to order — browse local vendors, order your
            favourites and track them from our oven to your door.
          </p>
          <div className="mt-5 flex gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-stone-700 transition hover:bg-red-600 hover:text-white dark:bg-stone-800 dark:text-stone-300"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-stone-700 transition hover:bg-red-600 hover:text-white dark:bg-stone-800 dark:text-stone-300"
            >
              <XLogo className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Explore</h3>
          <ul className="mt-4 space-y-2 text-sm text-stone-500 dark:text-stone-400">
            <li><Link href="/" className="hover:text-red-600">Home</Link></li>
            <li><Link href="/browse" className="hover:text-red-600">Browse Menu</Link></li>
            <li><Link href="/sign-up" className="hover:text-red-600">Become a Vendor</Link></li>
            <li><Link href="/sign-in" className="hover:text-red-600">Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Dashboards</h3>
          <ul className="mt-4 space-y-2 text-sm text-stone-500 dark:text-stone-400">
            <li><Link href="/dashboard/customer" className="hover:text-red-600">Customer Dashboard</Link></li>
            <li><Link href="/dashboard/vendor" className="hover:text-red-600">Vendor Dashboard</Link></li>
            <li><Link href="/dashboard/admin" className="hover:text-red-600">Admin Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-500 dark:text-stone-400">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-red-600" />
              123 Slice Street, Downtown
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-red-600" />
              +1 (555) 010-PIZZA
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-red-600" />
              hello@pizzahub.example
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-orange-100 py-5 text-center text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
        © {new Date().getFullYear()} PizzaHub. All rights reserved. Made fresh daily.
      </div>
    </footer>
  );
}
