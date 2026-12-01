/**
 * Root shell. Romanian document, Volber type stack (Inter for text and
 * display, Instrument Serif italic for payoff words, Geist Mono for labels),
 * the ambient aurora behind the glass, smooth scroll, and the page frame.
 */
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist_Mono, Instrument_Serif, Inter } from "next/font/google";
import { SkipLink } from "@/components/skip-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { TabBar, TabBarFallback } from "@/components/public/tab-bar";
import "./globals.css";

/* latin-ext covers ă â î ș ț. Inter is variable, one file serves every weight. */
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-inter",
  axes: ["opsz"],
});

const serif = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-accent",
});

const mono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-geist-mono",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Volber · Atelier de reparații mobile",
    template: "%s · Volber",
  },
  description:
    "Volber repară telefoane în București. Prețul în lei, înainte de predare. Garanție 90 de zile la piesa montată.",
  applicationName: "Volber",
};

export const viewport: Viewport = {
  themeColor: "#f4f4f6",
  viewportFit: "cover",
};

/*
  Runs before paint. Marks the document as motion-capable so headings and
  reveals start hidden instead of flashing in and out. Reduced motion and
  no-JS visitors never get the class, so they see everything at once.
*/
const MOTION_FLAG = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ro"
      className={`${inter.variable} ${serif.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
      </head>
      <body>
        <div className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <SmoothScroll />
        <SkipLink />
        <SiteHeader />
        <main id="continut" className="site-main">
          {children}
        </main>
        <SiteFooter />
        <Suspense fallback={<TabBarFallback />}>
          <TabBar />
        </Suspense>
      </body>
    </html>
  );
}
