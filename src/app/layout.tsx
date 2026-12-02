import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Currícula · CV Builder",
  description:
    "Crea, guarda, busca y descarga currículums en PDF desde un solo lugar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${figtree.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="shell">
          <header className="site-header">
            <Link href="/" className="brand">
              <span className="brand-mark">
                Currí<span>cula</span>
              </span>
              <span className="brand-sub">Constructor de currículums</span>
            </Link>
            <Link href="/cvs/new" className="btn primary">
              Nuevo CV
            </Link>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
