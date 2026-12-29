import type { Poll } from "./class-view";
import type { ItemStat, StudentRow } from "./submission";

/** Bốn dòng thầy cô đọc trong một phút trước giờ dạy. to: mục chi tiết ở dưới trang. */
export type DigestLine = { to: "ds" | "doan" | "loi" | "hoi"; label: string; text: string };
const codes = (list: string[]) => list.length > 12 ? `${list.slice(0, 12).join(", ")} và ${list.length - 12} em nữa` : list.join(", ");
const quote = (text: string) => `“${text.trim().replace(/\.+$/, "")}”`;

export function digest({ students, missing, polls, stats, asked }: { students: Pick<StudentRow, "student" | "done" | "total" | "film">[]; missing: number[] | null; polls: Poll[]; stats: ItemStat[]; asked: [string, string[]][] }): DigestLine[] {
  const lines: DigestLine[] = [];
  const late = students.filter(s => s.done < s.total), film = late.filter(s => s.film === ""), rest = late.filter(s => s.film !== "");
  const remind = [missing?.length && `chưa nộp: ${codes(missing.map(String))}`, film.length && `chưa xem hết phim: ${codes(film.map(s => s.student))}`, rest.length && `còn bước chưa xong: ${codes(rest.map(s => s.student))}`].filter(Boolean);
  if (remind.length) lines.push({ to: "ds", label: "Nhắc các em", text: `Mã số ${remind.join("; ")}.${missing?.length ? " Em chưa nộp có thể đang vướng máy hoặc mạng, thầy cô hỏi trước khi nhắc." : ""}` });
  /* Câu dự đoán chia lớp làm hai phe rõ nhất: hai ý đông nhất gần bằng nhau và cùng chiếm phần lớn lớp. */
  const split = polls.map(poll => { const [a, b] = [...poll.options].sort((x, y) => y.who.length - x.who.length); return { poll, a, b, score: a && b ? b.who.length / poll.total : 0 }; }).filter(x => x.score >= .15).sort((x, y) => y.score - x.score)[0];
  if (split) lines.push({ to: "doan", label: "Mở đầu tiết", text: `Hỏi lại câu ${quote(split.poll.prompt)}. Lớp chia hai ý: ${split.a.who.length} em chọn ${quote(split.a.text)}, ${split.b.who.length} em chọn ${quote(split.b.text)}.` });
  /* Giảng lại chỗ sửa rồi vẫn sai. Không còn em nào sai thì lấy chỗ nhiều em sai lần đầu. */
  const wrong = stats.filter(s => s.answered > 0 && s.wrongFirst > 0), stubborn = wrong.filter(s => s.wrongLast > 0).sort((a, b) => b.wrongLast / b.answered - a.wrongLast / a.answered), often = [...wrong].sort((a, b) => b.wrongFirst / b.answered - a.wrongFirst / a.answered);
  const again = (stubborn.length ? stubborn : often).filter((s, i, list) => list.findIndex(x => x.slip === s.slip) === i).slice(0, 2);
  if (again.length) lines.push({ to: "loi", label: "Giảng lại", text: `${again.map(s => `${s.slip} (${stubborn.length ? `${s.wrongLast}/${s.answered} em sửa rồi vẫn sai` : `${s.wrongFirst}/${s.answered} em sai lần đầu`})`).join("; ")}.` });
  if (asked[0]) lines.push({ to: "hoi", label: "Trả lời câu hỏi", text: `${quote(asked[0][0])}${asked[0][1].length > 1 ? `, ${asked[0][1].length} em hỏi` : ""}.` });
  return lines;
}
