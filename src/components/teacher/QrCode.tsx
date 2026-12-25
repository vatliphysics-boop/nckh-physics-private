"use client";

import { useMemo } from "react";
import qrcode from "qrcode-generator";

/** Mã QR vẽ ngay trong máy, không gửi đường link qua dịch vụ nào. */
export function QrCode({ text, className }: { text: string; className?: string }) {
  const { size, path } = useMemo(() => {
    const code = qrcode(0, "M");
    code.addData(text);
    code.make();
    const n = code.getModuleCount();
    let d = "";
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) if (code.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
    return { size: n, path: d };
  }, [text]);
  return <svg className={className} viewBox={`-4 -4 ${size + 8} ${size + 8}`} role="img" aria-label="Mã QR của link gửi lớp" shapeRendering="crispEdges">
    <rect x={-4} y={-4} width={size + 8} height={size + 8} fill="#fff" /><path d={path} fill="#17214a" />
  </svg>;
}
