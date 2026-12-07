import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Anek_Tamil, Mukta, Mukta_Malar } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const anek = Anek_Devanagari({
  subsets: ["devanagari", "latin"],
  axes: ["wdth"],
  variable: "--font-anek",
  display: "swap",
});

const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mukta",
  display: "swap",
});

// Tamil glyphs for readers who switch to தமிழ். Not preloaded: the browser
// only downloads them when Tamil text actually appears.
const anekTamil = Anek_Tamil({
  subsets: ["tamil"],
  axes: ["wdth"],
  variable: "--font-anek-tamil",
  display: "swap",
  preload: false,
});

const muktaMalar = Mukta_Malar({
  subsets: ["tamil"],
  weight: ["400", "500", "700"],
  variable: "--font-mukta-malar",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Damdaar24news — हर खबर सच तक",
    template: "%s | Damdaar24news",
  },
  description: "शहर, प्रदेश और देश की ताज़ा हिंदी खबरें — राजनीति, अपराध, खेल, मनोरंजन, बिज़नेस और वीडियो।",
  icons: { icon: "/logo.png", apple: "/logo.png" },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    siteName: "Damdaar24news",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#b11f1a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" className={`${anek.variable} ${mukta.variable} ${anekTamil.variable} ${muktaMalar.variable}`}>
      <body className="min-h-dvh overflow-x-clip antialiased">{children}</body>
    </html>
  );
}
