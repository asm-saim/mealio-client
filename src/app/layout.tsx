
import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  title: {
    default: "Mealio | Catering Service Management Platform",
    template: "%s | Mealio",
  },
  description:
    "Discover, compare and book professional catering packages for weddings, birthdays, corporate events and more.",
  openGraph: {
    type: "website",
    siteName: "Mealio",
    title: "Mealio | Catering Service Management Platform",
    description:
      "Discover, compare and book professional catering packages for weddings, birthdays, corporate events and more.",
    images: ["/hero/wedding.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable}`}>
      <body className="bg-background text-foreground min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
