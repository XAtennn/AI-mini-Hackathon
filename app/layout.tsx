import type { Metadata } from "next";
import "./globals.css";
import "./ux-refresh.css";

export const metadata: Metadata = {
  title: "อยู่ดี | ค้นหาหอพักใกล้ มมส.",
  description: "ค้นหา เปรียบเทียบ และเลือกหอพักรอบมหาวิทยาลัยมหาสารคามอย่างมั่นใจ",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
