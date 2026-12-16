import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import AppProviders from "./providers";
import AdminSidebarLayout from "./AdminSidebarLayout";

export const metadata: Metadata = {
  title: "ExpressLine Admin Console",
  description: "Manage bookings, customers, buses, routes, and reports for ExpressLine.",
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
            <AdminSidebarLayout>{children}</AdminSidebarLayout>
          </Suspense>
        </AppProviders>
      </body>
    </html>
  );
}
