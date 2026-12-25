/** Bài học viết số mũ dạng ^(…), chỉ số dưới dạng m_p, E_lk, E_lkr, và chỉ số hạt nhân bằng chữ số nhỏ (²³⁵₉₂U).
 * Hàm này tách ra từng đoạn để Word ghi thành chỉ số trên, chỉ số dưới thật.
 * Dấu âm trong chỉ số dùng dấu trừ toán học (−), vì gạch ngang (–) hay bị ngắt dòng ngay sau nó. */
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻", SUB = "₀₁₂₃₄₅₆₇₈₉₊₋", PLAIN = "0123456789+−";
const swap = (piece: string, from: string) => [...piece].map(c => PLAIN[from.indexOf(c)]).join("");
export type Piece = { text: string; as?: "sup" | "sub" };
export function pieces(text: string): Piece[] {
  const out: Piece[] = [];
  for (const piece of text.split(/(\^\([^()]*\)|ᴬ|_(?:lkr|lk|[A-Za-z])(?![A-Za-z])|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+|[₀₁₂₃₄₅₆₇₈₉₊₋]+)/)) {
    if (!piece) continue;
    if (piece.startsWith("^(")) out.push({ text: piece.slice(2, -1).replace(/–/g, "−"), as: "sup" });
    else if (piece === "ᴬ") out.push({ text: "A", as: "sup" });
    /* Gạch dưới chỉ là chỉ số khi đứng ngay sau một chữ cái. Không dùng (?<=…): iPhone trước iOS 16.4 không đọc được, cả trang sẽ trắng. */
    else if (/^_[A-Za-z]/.test(piece)) out.push(/[A-Za-z]$/.test(out.at(-1)?.text ?? "") ? { text: piece.slice(1), as: "sub" } : { text: piece });
    else if (SUP.includes(piece[0])) out.push({ text: swap(piece, SUP), as: "sup" });
    else if (SUB.includes(piece[0])) out.push({ text: swap(piece, SUB), as: "sub" });
    else out.push({ text: piece });
  }
  return out;
}
