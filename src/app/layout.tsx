import type { Metadata } from "next";
import localFont from "next/font/local";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./design-system.css";

/* Phông nằm sẵn trong kho (giấy phép OFL, xem src/app/fonts), nên dựng web không phải tải gì từ mạng. */
const fontSans = localFont({
  src: [
    { path: "./fonts/be-vietnam-pro-400.woff2", weight: "400" },
    { path: "./fonts/be-vietnam-pro-500.woff2", weight: "500" },
    { path: "./fonts/be-vietnam-pro-600.woff2", weight: "600" },
    { path: "./fonts/be-vietnam-pro-700.woff2", weight: "700" },
  ],
  variable: "--font-sans",
  display: "swap",
});

const fontMono = localFont({ src: "./fonts/jetbrains-mono-400.woff2", variable: "--font-mono", display: "swap", preload: false });

/** Chữ tiêu đề do người Việt thiết kế, lấy cảm hứng từ biển hiệu kẻ tay. */
const fontDisplay = localFont({
  src: [
    { path: "./fonts/phudu-500.woff2", weight: "500" },
    { path: "./fonts/phudu-700.woff2", weight: "700" },
    { path: "./fonts/phudu-800.woff2", weight: "800" },
  ],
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
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("vlhn12.v1.chu")==="to")document.documentElement.dataset.chu="to"}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

