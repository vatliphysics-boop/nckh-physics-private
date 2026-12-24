import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Phudu } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./design-system.css";

const fontSans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

/** Chữ tiêu đề do người Việt thiết kế, lấy cảm hứng từ biển hiệu kẻ tay. */
const fontDisplay = Phudu({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700", "800"],
  variable: "--font-phudu",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Vật lí hạt nhân 12 · Học liệu cho lớp học đảo ngược", template: "%s · Vật lí hạt nhân 12" },
  description:
    "Phim hoạt hình, mô phỏng, quiz và giáo án cho chương Vật lí hạt nhân lớp 12, bám sách giáo khoa thống nhất toàn quốc. Mở là dùng, không cần tài khoản.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontMono.variable} ${fontDisplay.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}

