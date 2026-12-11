import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "@/components/ui/sonner";
import { StoreShell } from "@/components/store/store-shell";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14B8A6",
};

export const metadata: Metadata = {
  title: "A Fashion Project — Editorial Luxury Shopping",
  description:
    "One-of-a-kind fashion pieces for women and men. Immersive product displays, curated collections, and effortless checkout with Card, UPI & Cash on Delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${playfair.variable} ${inter.variable} font-sans antialiased`}>
        <StoreProvider>
          <AuthProvider>
            <StoreShell>{children}</StoreShell>
            <Toaster position="top-center" richColors />
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
