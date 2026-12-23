import type { Metadata, Viewport } from "next";
import { Bai_Jamjuree, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import { getSiteUrl } from "@/lib/site";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const siteUrl = getSiteUrl();

/**
 * Self-hosted at build time by next/font: the files are served from this
 * site, so visitors' browsers never contact Google (GDPR, D-047).
 */
const fontDisplay = Bai_Jamjuree({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-bai-jamjuree",
});
const fontBody = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-ibm-plex-sans",
});
const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

const DESCRIPTION =
  "Weather monitoring stations, pyranometers, HS-DL dataloggers and SUN-SCADA for solar power plants, supplied and supported in India by Heyday Ventures.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Heyday Ventures | Solar weather monitoring and SCADA, India",
    template: "%s · Heyday Ventures",
  },
  description: DESCRIPTION,
  applicationName: "Heyday Ventures",
  authors: [{ name: "Heyday Ventures", url: siteUrl }],
  creator: "Heyday Ventures",
  publisher: "Heyday Ventures",
  category: "technology",
  formatDetection: { telephone: true, email: true, address: true },
  icons: {
    icon: [{ url: "/brand/heyday-favicon.png", type: "image/png" }],
    shortcut: "/brand/heyday-favicon.png",
    apple: [{ url: "/brand/heyday-favicon.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Heyday Ventures",
    title: "Heyday Ventures | Solar weather monitoring, dataloggers and SCADA",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Heyday Ventures | Solar weather monitoring, dataloggers and SCADA",
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  // Paste the token from Google Search Console / Bing Webmaster Tools into these env vars.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef2f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f14" },
  ],
};

const themeBootScript = `(function(){try{var t=localStorage.getItem("heyday-theme");if(t==="light"){document.documentElement.style.colorScheme="light";}else{document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}}catch(e){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. ColorZilla) inject
    // attributes like cz-shortcut-listen onto <html>/<body> before hydrate.
    <html
      lang="en-IN"
      className={`${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased" suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
