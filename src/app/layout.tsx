import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Ask AI",
    template: "%s | Ask AI",
  },
  description:
    "Ask AI questions about text, English speech transcripts, and images in a production-ready Next.js app.",
};

const navItems = [
  { href: "/text", label: "Text" },
  { href: "/audio", label: "Audio" },
  { href: "/image", label: "Image" },
] as const;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <div className="app-shell">
            <header className="app-nav">
              <Link className="brand" href="/">
                <span>Ask AI</span>
                <MessageCircle aria-hidden="true" size={22} strokeWidth={1.7} />
              </Link>
              <nav className="nav-links" aria-label="Primary navigation">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    {item.label}
                  </Link>
                ))}
              </nav>
            </header>
            <main className="app-main">{children}</main>
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}
