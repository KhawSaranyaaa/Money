import type { Metadata } from "next";
import { Anuphan } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  display: "swap",
  variable: "--font-anuphan",
});

export const metadata: Metadata = {
  title: "Party Split — หารบิลปาร์ตี้ให้แฟร์",
  description: "เช็กชื่อ แบ่งค่าใช้จ่าย และเคลียร์บิลปาร์ตี้กับเพื่อนในที่เดียว",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`h-full antialiased ${anuphan.variable}`}>
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
