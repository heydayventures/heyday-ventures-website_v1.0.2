import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Heyday Ventures",
    template: "%s · Heyday Ventures",
  },
  description:
    "Sun SCADA, weather sensors, PV Analyzer, and Sky Insight solar forecasting — our technology, your success.",
  applicationName: "Heyday Ventures",
  icons: {
    icon: [{ url: "/brand/heyday-favicon.png", type: "image/png" }],
    shortcut: "/brand/heyday-favicon.png",
    apple: [{ url: "/brand/heyday-favicon.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Heyday Ventures",
    title: "Heyday Ventures",
    description:
      "Sun SCADA, weather sensors, PV Analyzer, and Sky Insight solar forecasting — our technology, your success.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Heyday Ventures",
    description:
      "Sun SCADA, weather sensors, PV Analyzer, and Sky Insight solar forecasting — our technology, your success.",
  },
  robots: {
    index: true,
    follow: true,
  },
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-dvh flex-col antialiased" suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
