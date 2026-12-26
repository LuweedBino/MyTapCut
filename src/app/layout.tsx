import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyTapCut: video editor with AI",
  description: "Make videos the easy way. Build My Video With AI walks you through it, from script to teleprompter to finished video. Plus a B-roll builder, auto captions, free music and a private Media Vault.",
  applicationName: "MyTapCut",
  appleWebApp: { capable: true, title: "MyTapCut", statusBarStyle: "default" },
  icons: { icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/icons/apple-180.png" },
};

// Pinch zoom must keep working on every page: never lower maximumScale or set userScalable: false here.
export const viewport: Viewport = { width: "device-width", initialScale: 1, minimumScale: 1, maximumScale: 5, userScalable: true, themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
