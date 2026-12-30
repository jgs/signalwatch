import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IM_Fell_Double_Pica, JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { count, finds } from "@/lib/finds";
import "./globals.css";
import "./portfolio.css";
import "./research.css";
import "./room.css";

const fell = IM_Fell_Double_Pica({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-fell",
  display: "swap"
});

const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

const share = `A study at night where every object opens a find: a painting bought for Hitler’s museum, a stone that was “impossible to decipher”, a nun told to say Mass and ${count(finds.slice(3)).toLowerCase()} more.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://jgsops.dev"),
  title: {
    default: "Anxo Fandiño, old manuscripts read with AI",
    template: "%s / Anxo Fandiño"
  },
  description:
    `Anxo Fandiño uses AI to read old manuscripts and check history against the original documents. ${count(finds)} finds, from a witness at Paquimé in 1566 to a painting bought for Hitler’s museum in 1940.`,
  icons: {
    icon: [
      { url: "/portfolio-mark.svg", type: "image/svg+xml" }
    ],
    apple: "/apple-icon.png"
  },
  openGraph: {
    title: "Anxo Fandiño, old manuscripts read with AI",
    description: share,
    url: "https://jgsops.dev",
    siteName: "Anxo Fandiño",
    type: "website",
    images: [
      {
        url: "/share.jpg",
        width: 1200,
        height: 630,
        alt: "A study at night: a model ship on a shelf, an old painting, a map of Spain, a carved stone, a red chair and a desk with a green lamp"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Anxo Fandiño, old manuscripts read with AI",
    description: share,
    images: ["/share.jpg"]
  }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${fell.variable} ${sans.variable} ${mono.variable} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
