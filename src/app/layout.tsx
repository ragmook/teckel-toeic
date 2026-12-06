import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import AppProvider from "@/components/AppProvider";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Teckel TOEIC — Révise le TOEIC avec ton teckel",
  description:
    "Adopte un teckel, prends-en soin en révisant le TOEIC (Parts 1 à 7) dans sa maison interactive, ronge tes os à réviser, et défie tes amis en duel ou en promenade à deux.",
  applicationName: "Teckel TOEIC",
  openGraph: {
    title: "Teckel TOEIC",
    description: "Ton teckel compte sur toi : une question TOEIC = une croquette 🐾",
    type: "website",
    locale: "fr_FR",
  },
};

export const viewport: Viewport = {
  themeColor: "#F2D2B0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${nunito.variable} ${fredoka.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
