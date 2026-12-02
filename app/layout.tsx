import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
export const metadata: Metadata = {
  title: "PHANTOM — A little less feed. A lot more signal.",
  description: "A living network inspired by the original Bulletin Board Systems. Explore community rooms, live conversations, and a knowledge archive. Try the interactive demo."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={mono.variable}>{children}</body></html>;
}