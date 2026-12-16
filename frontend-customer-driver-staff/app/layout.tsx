import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import AppProviders from "./providers";
import PortalSidebarLayout from "./PortalSidebarLayout";

export const metadata: Metadata = {
  title: "BusGo | Book a Trip",
  description: "Search buses, choose seats, and book your next trip with BusGo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <AppProviders>
          <Suspense fallback={null}>
            <PortalSidebarLayout>{children}</PortalSidebarLayout>
          </Suspense>
        </AppProviders>
      </body>
    </html>
  );
}
