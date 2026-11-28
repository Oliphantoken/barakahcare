"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Home" },
  { href: "/errands", label: "Explore" },
  { href: "/errands/me", label: "My errands" },
  { href: "/errands/new", label: "New errand" },
  { href: "/profile", label: "Profile" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="sidebar">
        <p className="sidebar-brand">Barakah Care</p>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-link ${pathname === link.href ? "nav-link-active" : ""}`}
          >
            {link.label}
          </Link>
        ))}
      </aside>

      <nav className="bottom-nav">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`px-3 py-1 text-xs ${pathname === link.href ? "font-semibold" : ""}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}