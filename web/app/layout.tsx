import type { Metadata } from "next";
import "./globals.css";

import NotificationPopup from "./components/NotificationPopup";

import { DM_Sans, Fraunces } from "next/font/google";
import CookieNotice from "./components/CookieNotice";
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Barakah Care",
  description: "Support for women, by women.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} h-full antialiased`}
    > 
      <body className="min-h-full flex flex-col">
         <NotificationPopup />
        {children}
        <CookieNotice />
      </body>
    </html>
  );
}
