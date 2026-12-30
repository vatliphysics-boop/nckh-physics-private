import type { Stage } from "@/lib/lesson/types";
import { ID, KINDS, type Entry, type KindId } from "./kinds";
import { isOwnId, packOwn, unpackOwn, type Own } from "./own";

/** Bài dạy thầy cô tự ghép từ kho: tên bài và danh sách món theo ba giai đoạn. */
export type Pick = { id: string; stage: Stage; minutes: number; /** Thứ tự bước trong giai đoạn, đếm từ 0, theo các bước của kiểu dạy. Bài không chia bước thì không có. */ step?: number; /** Món thầy cô tự soạn hoặc đã sửa; món nguyên bản của kho thì không có. */ own?: Own };
export type Plan = { name: string; picks: Pick[]; /** Kiểu dạy thầy cô chọn làm khung, xem models.ts. */ kieu?: string };
export const STAGE_IDS: Stage[] = ["truoc", "trong", "sau"];
export const MAX_PICKS = 60;
export const EMPTY_PLAN: Plan = { name: "", picks: [] };
export const kindOf = (id: string) => KINDS[id[0] as KindId];
export const kindIdOf = (pick: Pick) => pick.own?.loai ?? pick.id[0] as KindId;
export const kindOfPick = (pick: Pick) => KINDS[kindIdOf(pick)];
export const isItemId = (id: string) => ID.test(id) && id[0] in KINDS;
export const newPick = (id: string): Pick => ({ id, stage: kindOf(id).stage, minutes: kindOf(id).minutes });
export const cleanMinutes = (value: unknown) => Math.max(1, Math.min(180, Math.round(Number(value)) || 1));
export const minutesOf = (picks: Pick[], stage?: Stage) => picks.filter(p => !stage || p.stage === stage).reduce((sum, p) => sum + p.minutes, 0);

/** Cả bài dạy nằm gọn trong đường link, nên gửi cho lớp hay cho đồng nghiệp đều không cần tài khoản.
 * Dạng: mon=k301.c304-m301*n312_3.n315-r302. Dấu gạch ngăn ba giai đoạn, dấu sao ngăn các bước, dấu gạch dưới là số phút khác mặc định. */
export function encodePlan({ name, picks, kieu }: Plan) {
  const part = (stage: Stage) => { let text = "", at = 0; for (const p of picks.filter(x => x.stage === stage)) { const one = !p.own && p.minutes === kindOf(p.id).minutes ? p.id : `${p.id}_${p.minutes}`, on = Math.max(at, p.step ?? at); text += `${"*".repeat(on - at) || (text ? "." : "")}${one}`; at = on; } return text; };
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
  const stepped = parts.some(part => part.includes("*"));
  const picks = parts.flatMap((part, index) => part.split("*").flatMap((group, step) => group.split(".").flatMap((text): Pick[] => {
    const [id, minutes] = text.split("_");
    if (!isItemId(id) || seen.has(id) || (isOwnId(id) && !own[id])) return [];
    seen.add(id);
    /* Link chỉ có một phần, không gạch nối: dùng giai đoạn mặc định của từng món. */
    return [{ ...newPick(id), ...(parts.length > 1 && { stage: STAGE_IDS[index] }), ...(minutes && { minutes: cleanMinutes(minutes) }), ...(stepped && { step: Math.min(step, 9) }), ...(own[id] && { own: own[id] }) }];
  }))).slice(0, MAX_PICKS);
  const kieu = /^[a-z-]{3,24}$/.test(query.get("kieu") ?? "") ? query.get("kieu")! : undefined;
  /* Link gửi lớp từ bài dựng sẵn không mang tên bài, chỉ mang số bài, cho ngắn và dễ quét. */
  const bai = /^2[1-5]$/.test(query.get("bai") ?? "") ? `Bài ${query.get("bai")}` : "";
  return { name: (query.get("ten") || bai).slice(0, 80), picks: STAGE_IDS.flatMap(stage => picks.filter(p => p.stage === stage)), ...(kieu && { kieu }) };
}

/** Câu luyện tập đứng liền nhau trong cùng giai đoạn thì thành một bộ câu hỏi. Khởi động và ra về có chỗ riêng trong tiết nên đứng riêng. */
const PRACTICE = "ndsjplf";
const isPractice = (pick: Pick) => PRACTICE.includes(kindIdOf(pick));
export type Block = { picks: Pick[]; set: boolean };
/** Chia danh sách món của một giai đoạn thành từng khối: một món đứng riêng, hoặc một bộ câu hỏi. Câu của hai bước khác nhau không gộp. */
export function blocksOf(picks: Pick[]): Block[] {
  const out: Block[] = [];
  for (const pick of picks) { const last = out.at(-1)?.picks; if (last && isPractice(pick) && isPractice(last[0]) && last[0].stage === pick.stage && last[0].step === pick.step) last.push(pick); else out.push({ picks: [pick], set: false }); }
  return out.map(({ picks: list }) => ({ picks: list, set: list.length > 1 }));
}
/** Thêm món vào bài. Câu hỏi thì vào ngay sau câu cuối của bộ đang có, nên các câu luôn nằm chung một chỗ. */
export function addPicks(picks: Pick[], ids: string[]): Pick[] {
  let next = picks;
  for (const id of ids) {
    if (next.length >= MAX_PICKS || next.some(p => p.id === id)) continue;
    const pick = newPick(id); if (!isPractice(pick)) { next = [...next, pick]; continue; }
    const own = next.findLastIndex(p => isPractice(p) && p.stage === pick.stage), at = own >= 0 ? own : next.findLastIndex(isPractice);
    next = at < 0 ? [...next, { ...pick, stage: "trong" }] : [...next.slice(0, at + 1), { ...pick, stage: next[at].stage, ...(next[at].step !== undefined && { step: next[at].step }) }, ...next.slice(at + 1)];
  }
  return settle(next);
}
/** Bài có chia bước thì món nào cũng phải thuộc một bước, và các bước đi theo thứ tự. Món mới thêm vào thì theo bước của món đứng trước. */
export function settle(picks: Pick[]): Pick[] {
  if (!picks.some(p => p.step !== undefined)) return picks;
  const last: Partial<Record<Stage, number>> = {};
  return picks.map(p => { const step = Math.max(p.step ?? last[p.stage] ?? 0, last[p.stage] ?? 0); last[p.stage] = step; return p.step === step ? p : { ...p, step }; });
}
/** Bỏ dấu chia bước, dùng khi thầy cô đổi sang kiểu dạy khác. */
export const unstep = (picks: Pick[]): Pick[] => picks.map(p => { const rest = { ...p }; delete rest.step; return rest; });
const reorder = (picks: Pick[], stage: Stage, order: Pick[]) => { let i = 0; return picks.map(p => p.stage === stage ? order[i++] : p); };
/** Dời cả khối lên hay xuống trong cùng giai đoạn. */
export function shiftBlock(picks: Pick[], id: string, by: -1 | 1): Pick[] {
  const stage = picks.find(p => p.id === id)?.stage; if (!stage) return picks;
  const blocks = blocksOf(picks.filter(p => p.stage === stage)), from = blocks.findIndex(b => b.picks.some(p => p.id === id)), to = from + by;
  if (to < 0 || to >= blocks.length) return picks;
  /* Ở đầu hay cuối một bước: dời qua bước bên cạnh, chưa vượt món nào. */
  const near = blocks[to].picks[0].step, mine = blocks[from].picks; if (near !== mine[0].step) return picks.map(p => mine.includes(p) ? { ...p, step: near } : p);
  [blocks[from], blocks[to]] = [blocks[to], blocks[from]];
  return reorder(picks, stage, blocks.flatMap(b => b.picks));
}
/** Dời một món lên hay xuống. Câu trong bộ thì đổi chỗ trong bộ; món đứng riêng thì bước qua cả bộ, không chen vào giữa. */
export function shift(picks: Pick[], id: string, by: -1 | 1): Pick[] {
  const pick = picks.find(p => p.id === id); if (!pick) return picks;
  const order = picks.filter(p => p.stage === pick.stage), block = blocksOf(order).find(b => b.picks.includes(pick))!; if (!block.set) return shiftBlock(picks, id, by);
  const other = block.picks[block.picks.indexOf(pick) + by]; if (!other) return picks;
  return reorder(picks, pick.stage, order.map(p => p === pick ? other : p === other ? pick : p));
}

/** Bài mẫu: tám món vừa đúng 45 phút trên lớp, thêm phần tự học trước giờ và bài làm sau giờ. Thầy cô bắt đầu từ đó rồi thay món. */
export type Recipe = { lesson: number; name: string; kinds: [KindId, Stage, number][] };
export const RECIPES: Recipe[] = [21, 22, 23, 24, 25].map(lesson => ({
  lesson, name: `Bài ${lesson}: một tiết 45 phút`,
  kinds: [["c", "truoc", 1], ["k", "truoc", 3], ["m", "trong", 1], ["i", "trong", 1], ["n", "trong", 2], ["l", "trong", 1], ["b", "trong", 1], ["g", "trong", 1], ["r", "trong", 1], ["s", "sau", 2], ["d", "sau", 1]],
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
