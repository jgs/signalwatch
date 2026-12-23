import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IM_Fell_Double_Pica, JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./portfolio.css";
import "./research.css";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://jgsops.dev"),
  title: {
    default: "Anxo Fandiño, old manuscripts read with AI",
    template: "%s / Anxo Fandiño"
  },
  description:
    "Anxo Fandiño uses AI to read old handwriting and check history against the original documents: Paquimé in 1566, the hurricane of 1722, Agadir in 1731 and a Kushan coin.",
  icons: {
    icon: [
      { url: "/portfolio-mark.svg", type: "image/svg+xml" }
    ],
    apple: "/apple-icon.png"
  },
  openGraph: {
    title: "Anxo Fandiño, old manuscripts read with AI",
    description:
      "A witness at Paquimé, a storm from Tenerife to Huelva and an earthquake that was probably a storm. Move the lens and read the original page.",
    url: "https://jgsops.dev",
    siteName: "Anxo Fandiño",
    type: "website",
    images: [
      {
        url: "/share.jpg",
        width: 1200,
        height: 630,
        alt: "A 16th-century manuscript page with a blue lens turning the handwriting into English"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Anxo Fandiño, old manuscripts read with AI",
    description:
      "A witness at Paquimé, a storm from Tenerife to Huelva and an earthquake that was probably a storm. Move the lens and read the original page.",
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
