/** Những đoạn phim em đã xem thật, viết gọn thành "0-62,90-130" (giây). Tua qua đoạn nào thì đoạn ấy không được tính. */
export type Span = [from: number, to: number];
/** Hai đoạn cách nhau không quá ngần này giây thì coi là liền nhau: trình duyệt báo mốc thời gian không đều. */
const JOIN = 1.5;
/** Khúc bỏ sót ngắn hơn ngần này giây thì không bắt xem lại. */
const TINY = 4;

export function parseSpans(text: string | undefined): Span[] {
  return (text ?? "").split(",").flatMap(part => {
    const match = part.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/);
    return match && Number(match[2]) > Number(match[1]) ? [[Number(match[1]), Number(match[2])] as Span] : [];
  });
}
export const writeSpans = (spans: Span[]) => spans.map(([a, b]) => `${Math.round(a * 10) / 10}-${Math.round(b * 10) / 10}`).join(",");

export function addSpan(spans: Span[], from: number, to: number): Span[] {
  if (!(to > from) || from < 0) return spans;
  const all = [...spans, [from, to] as Span].sort((a, b) => a[0] - b[0]), out: Span[] = [];
  for (const [a, b] of all) {
    const last = out.at(-1);
    if (last && a <= last[1] + JOIN) last[1] = Math.max(last[1], b); else out.push([a, b]);
  }
  return out;
}
/** Các khúc chưa xem, bỏ qua khúc quá ngắn. */
export function gaps(spans: Span[], length: number): Span[] {
  const out: Span[] = [];
  let at = 0;
  for (const [a, b] of spans) { if (a - at >= TINY) out.push([at, a]); at = Math.max(at, b); }
  if (length - at >= TINY) out.push([at, length]);
  return out;
}
/** Phần trăm đã xem. Chỉ báo 100 khi không còn khúc nào phải xem lại. */
export function watchedPercent(spans: Span[], length: number) {
  if (!(length > 0)) return 0;
  if (!gaps(spans, length).length) return 100;
  return Math.min(99, Math.floor(100 * spans.reduce((sum, [a, b]) => sum + Math.min(b, length) - Math.min(a, length), 0) / length));
}
