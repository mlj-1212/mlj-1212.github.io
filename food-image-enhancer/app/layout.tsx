import type { Metadata, Viewport } from "next";
import { Noto_Sans_SC } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "美食图片美化 - 让美食照片更诱人",
  description: "在线美食图片美化工具，智能增强图片色彩、对比度和亮度，让您的美食照片更加诱人，提升外卖平台点击率",
  keywords: ["美食图片", "图片美化", "外卖图片", "图片增强", "美食摄影"],
  authors: [{ name: "Food Image Enhancer" }],
  openGraph: {
    title: "美食图片美化 - 让美食照片更诱人",
    description: "在线美食图片美化工具，智能增强图片色彩、对比度和亮度",
    type: "website",
    locale: "zh_CN",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#FF6B35",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={cn("font-sans", notoSansSC.variable)}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
