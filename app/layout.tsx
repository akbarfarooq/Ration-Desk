import type { Metadata } from "next";
import Link from "next/link";
import { IBM_Plex_Mono, IBM_Plex_Sans, Newsreader } from "next/font/google";
import SiteNav from "./components/site-nav";
import "./tokens.css";
import "./globals.css";

const display = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal"],
  variable: "--font-newsreader",
  display: "swap",
});

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <header className="masthead">
          <div className="masthead-inner">
            <div className="masthead-top">
              <span>Welfare desk · Karachi</span>
              <span>Monthly ration register</span>
            </div>
            <Link href="/" className="wordmark">
              Ration Desk
            </Link>
            <SiteNav />
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <p>
            <strong>Ration Desk</strong> — records stay in this browser. Never share a
            full CNIC.
          </p>
        </footer>
      </body>
    </html>
  );
}
