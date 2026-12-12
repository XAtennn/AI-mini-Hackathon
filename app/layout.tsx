import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "อยู่ดี | ค้นหาหอพักใกล้ มมส.",
  description: "ค้นหา เปรียบเทียบ และเลือกหอพักรอบมหาวิทยาลัยมหาสารคาม เขตขามเรียง",
  applicationName: "อยู่ดี – MSU Dorm Finder",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
