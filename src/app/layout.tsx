import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { plexArabic } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "سند | مساعد آمن ضد الابتزاز والعنف الرقمي",
  description:
    "سند مساعد باللهجة الفلسطينية بيساعد البنات بأول لحظة: يحلل الرسائل المشبوهة، ويعطي خطة أول 24 ساعة، ويرشد لتوثيق الأدلة وتأمين الحسابات وجهات الدعم. بدون تسجيل وبدون حفظ محادثات.",
  // Prototype under review with partner organizations: keep it out of search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1e3a5f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={plexArabic.variable}>
      <body>{children}</body>
    </html>
  );
}
