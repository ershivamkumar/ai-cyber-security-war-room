import type { Metadata } from "next";
import "./globals.css";
import { NavigationProvider } from "@/components/NavigationContext";

export const metadata: Metadata = {
  title: "AI Cyber Security War Room",
  description: "Next-Gen Autonomous SOC & Incident Investigation Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-slate-950 text-slate-100">
        <NavigationProvider>{children}</NavigationProvider>
      </body>
    </html>
  );
}
