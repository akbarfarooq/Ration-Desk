import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <Link href="/">Families</Link>
          <Link href="/stock">Stock</Link>
          <Link href="/distribution">Distribution</Link>
          <Link href="/reports">Reports</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
