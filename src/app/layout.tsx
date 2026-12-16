import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Iphaty - إدارة مشروعات الشبكات",
  description: "نظام عربي لإدارة مشروعات الراوترات ونقاط الوصول والكاميرات",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
