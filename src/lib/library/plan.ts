import type { Stage } from "@/lib/lesson/types";
import { ID, KINDS, type Entry, type KindId } from "./kinds";
import { isOwnId, packOwn, unpackOwn, type Own } from "./own";

/** Bài dạy thầy cô tự ghép từ kho: tên bài và danh sách món theo ba giai đoạn. */
export type Pick = { id: string; stage: Stage; minutes: number; /** Món thầy cô tự soạn hoặc đã sửa; món nguyên bản của kho thì không có. */ own?: Own };
export type Plan = { name: string; picks: Pick[]; /** Kiểu dạy thầy cô chọn làm khung, xem models.ts. */ kieu?: string };
export const STAGE_IDS: Stage[] = ["truoc", "trong", "sau"];
export const MAX_PICKS = 60;
export const EMPTY_PLAN: Plan = { name: "", picks: [] };
export const kindOf = (id: string) => KINDS[id[0] as KindId];
export const kindOfPick = (pick: Pick) => KINDS[pick.own?.loai ?? pick.id[0] as KindId];
export const isItemId = (id: string) => ID.test(id) && id[0] in KINDS;
export const newPick = (id: string): Pick => ({ id, stage: kindOf(id).stage, minutes: kindOf(id).minutes });
export const cleanMinutes = (value: unknown) => Math.max(1, Math.min(180, Math.round(Number(value)) || 1));
export const minutesOf = (picks: Pick[], stage?: Stage) => picks.filter(p => !stage || p.stage === stage).reduce((sum, p) => sum + p.minutes, 0);

/** Cả bài dạy nằm gọn trong đường link, nên gửi cho lớp hay cho đồng nghiệp đều không cần tài khoản.
 * Dạng: mon=k301.c304-m301.n312_3-r302. Dấu gạch ngăn ba giai đoạn, dấu gạch dưới là số phút khác mặc định. */
export function encodePlan({ name, picks, kieu }: Plan) {
  const part = (stage: Stage) => picks.filter(p => p.stage === stage).map(p => !p.own && p.minutes === kindOf(p.id).minutes ? p.id : `${p.id}_${p.minutes}`).join(".");
  const query = new URLSearchParams({ mon: STAGE_IDS.map(part).join("-"), ...(name.trim() && { ten: name.trim().slice(0, 80) }), ...(kieu && { kieu }) });
  return query.toString();
}
/** Món tự soạn nằm sau dấu #, nên không gửi lên máy chủ. Bài không có món tự soạn thì link như cũ. */
export const ownPart = ({ picks }: Plan) => packOwn(Object.fromEntries(picks.flatMap(p => p.own ? [[p.id, p.own]] : [])));
export function planLink(page: string, plan: Plan, extra = "") { const own = ownPart(plan); return `${page}?${encodePlan(plan)}${extra}${own ? `#r=${own}` : ""}`; }
export const samePlan = (a: Plan, b: Plan) => planLink("", a) === planLink("", b);
export function decodePlan(query: URLSearchParams, hash = ""): Plan {
  const own = unpackOwn(new URLSearchParams(hash).get("r") ?? "");
  const seen = new Set<string>(), parts = (query.get("mon") ?? "").split("-").slice(0, 3);
  const picks = parts.flatMap((part, index) => part.split(".").flatMap((text): Pick[] => {
    const [id, minutes] = text.split("_");
    if (!isItemId(id) || seen.has(id) || (isOwnId(id) && !own[id])) return [];
    seen.add(id);
    /* Link chỉ có một phần, không gạch nối: dùng giai đoạn mặc định của từng món. */
    return [{ ...newPick(id), ...(parts.length > 1 && { stage: STAGE_IDS[index] }), ...(minutes && { minutes: cleanMinutes(minutes) }), ...(own[id] && { own: own[id] }) }];
  })).slice(0, MAX_PICKS);
  const kieu = /^[a-z-]{3,24}$/.test(query.get("kieu") ?? "") ? query.get("kieu")! : undefined;
  return { name: (query.get("ten") ?? "").slice(0, 80), picks: STAGE_IDS.flatMap(stage => picks.filter(p => p.stage === stage)), ...(kieu && { kieu }) };
}

/** Dời một món lên hay xuống trong cùng giai đoạn. */
export function shift(picks: Pick[], id: string, by: -1 | 1): Pick[] {
  const from = picks.findIndex(p => p.id === id); if (from < 0) return picks;
  let to = from + by;
  while (to >= 0 && to < picks.length && picks[to].stage !== picks[from].stage) to += by;
  if (to < 0 || to >= picks.length) return picks;
  const next = [...picks]; [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** Bài mẫu: tám món vừa đúng 45 phút trên lớp, thêm phần tự học trước giờ và bài làm sau giờ. Thầy cô bắt đầu từ đó rồi thay món. */
export type Recipe = { lesson: number; name: string; kinds: [KindId, Stage, number][] };
export const RECIPES: Recipe[] = [21, 22, 23, 24, 25].map(lesson => ({
  lesson, name: `Bài ${lesson}: một tiết 45 phút`,
  kinds: [["c", "truoc", 1], ["k", "truoc", 3], ["m", "trong", 1], ["i", "trong", 1], ["n", "trong", 2], ["b", "trong", 1], ["l", "trong", 1], ["g", "trong", 1], ["r", "trong", 1], ["s", "sau", 2], ["d", "sau", 1]],
}));
/** Chọn món cho bài mẫu. seed đổi thì ra bộ khác, để bấm “Đổi bộ món khác”. Mỗi loại ưu tiên các chủ đề chưa có. */
export function compose(entries: Entry[], recipe: Recipe, seed = 0): Plan {
  const topics = new Set<string>(), picks: Pick[] = [];
  const order = (id: string) => { let h = 2166136261 ^ (seed * 2654435761); for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
  for (const [kind, stage, count] of recipe.kinds) {
    let pool = entries.filter(e => e.kind === kind && (e.lesson === recipe.lesson || (recipe.lesson === 25 && kind === "c"))).sort((a, b) => order(a.id) - order(b.id));
    if (!pool.length) pool = entries.filter(e => e.kind === kind).sort((a, b) => order(a.id) - order(b.id));
    for (let i = 0; i < count && pool.length; i++) {
      const next = pool.find(e => !topics.has(`${kind}${e.topic}`)) ?? pool[0];
      topics.add(`${kind}${next.topic}`); pool = pool.filter(e => e !== next); picks.push({ ...newPick(next.id), stage });
    }
  }
  return { name: recipe.name, picks };
}
