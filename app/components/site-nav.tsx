"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/reports", label: "Reports" },
];

export default function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
