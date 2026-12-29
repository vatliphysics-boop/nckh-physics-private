import { LESSONS } from "@/data/lessons/all";
import { DECAY_CASES } from "./decays";
import { gradablesOf, requiredIds, WATCHED, type Gradable } from "./scoring";
import { mistakesOf } from "./journal";
import type { Submission } from "./submission";
import { qid, type BlockOf } from "./types";

/** Lớp giả định để thầy cô xem thử bảng tổng hợp. Số do máy tạo, không phải kết quả của học sinh thật. */
export const SAMPLE_CLASS = "Lớp-mẫu";
export const SAMPLE_SIZE = 30;
const ABSENT = new Set([4, 17, 26]);
const QUESTIONS = ["Vì sao 10 hạt mà đếm được 7 hạt phân rã, không phải 5?", "Chu kì bán rã có đổi khi đun nóng không ạ?", "Hạt nhân con có còn phóng xạ nữa không?", "Electron của tia β lấy ở đâu ra?"];
const PROPOSALS = ["Chạy mô phỏng nhiều lượt, mỗi lượt đếm số hạt còn lại sau một chu kì.", "Chạy một lượt với 10 hạt xem có còn 5 không.", "So 10 hạt với 800 hạt, xem mẫu nào gần một nửa hơn.", "Em chưa biết."];
/** Phiếu dự đoán: tỉ lệ em chọn từng phương án, kèm lí do hay gặp. */
const GUESS: Record<string, { share: number[]; why?: string[] }> = {
  muoi: { share: [.44, .33, .19, .04], why: ["Chu kì bán rã là thời gian còn một nửa, nên còn 5.", "Mỗi hạt có một nửa khả năng nên có lúc nhiều, lúc ít.", "Từng hạt phân rã ngẫu nhiên thì làm sao biết trước.", "Em nghĩ hết chu kì là phân rã hết."] },
  tamtram: { share: [.38, .49, .13] },
  songlau: { share: [.46, .39, .15] },
};
/** Câu trả lời mẫu cho các ô tự viết sau giờ học. */
const WRITTEN: Record<string, string[]> = {
  "infographic.ghichu": ["Khoa xạ trị ở bệnh viện dùng tia gamma. Em đứng ngoài cửa có biển cảnh báo, không nán lại lâu.", "Nhà máy đo độ dày giấy dùng tia beta. Em giữ khoảng cách và không chạm vào máy.", "Bãi phế liệu có thể lẫn nguồn phóng xạ. Thấy biển cảnh báo thì em tránh xa và báo người lớn.", "Bệnh viện, em mặc áo dày."],
  "phantu.bangchung": ["Em đoán 10 hạt còn đúng 5. Nhóm em chạy ba lượt ra 6, 3, 5 nên em đổi ý.", "Mẫu 800 hạt lần nào cũng còn gần 400, còn 1 hạt thì lúc mất lúc còn.", "Em giữ ý kiến vì 800 hạt còn 391, 408, 402.", "Em đã hiểu bài."],
  "phantu.gioihan": ["Mẫu thật có rất nhiều hạt, không phải 800.", "Máy đếm thật còn đếm cả phông nền.", "Mô phỏng không có hạt nhân con tiếp tục phân rã.", "Em không biết."],
  "soloi.visao": ["Em đọc lướt nên không để ý đề hỏi còn lại hay đã phân rã. Lần sau em gạch chân chữ đó.", "Em nhớ nhầm là chia đều, thật ra mỗi chu kì chỉ mất một nửa của số đang có. Em sẽ kẻ bảng trước.", "Em chọn đại. Lần sau em đọc hết các phương án.", "Em tính nhầm."],
  "phantu.tieptheo": ["Ghi dự đoán ra giấy trước khi xem phim.", "Làm lại câu sai ngay chứ không để cuối tuần.", "Vẽ đồ thị tay một lần trước khi dùng máy.", "Em sẽ cố gắng hơn."],
};

/** Dấu hiệu để tự biết đã đạt mục tiêu, từ cụ thể tới chung chung. */
const SIGNS = ["Em giải lại được câu 5 của quiz mà không xem lời giải.", "Em giảng được cho bạn cùng bàn vì sao 800 hạt thì đoán được.", "Em làm đúng cả sáu câu quiz.", "Em hiểu bài."];

function random(seed: number) {
  let state = seed;
  return () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
}
const pickBy = (share: number[], roll: number) => { let sum = 0; for (let i = 0; i < share.length; i++) { sum += share[i]; if (roll < sum) return i; } return share.length - 1; };
const row = (stage: "truoc" | "sau", day: number, number: number, first: Record<string, string>, last: Record<string, string>): Submission => ({
  days: Object.fromEntries([...new Set(Object.keys(last).map(id => id.split(".")[0]))].map((block, i) => [block, `2027-03-0${stage === "truoc" && number % 3 && i < 3 ? day - 1 : day}`])),
  v: 1, id: `mau-${stage}-${String(number).padStart(4, "0")}`, lesson: "B23", stage, klass: SAMPLE_CLASS, student: String(number).padStart(2, "0"), at: new Date(Date.UTC(2027, 2, day, 12, number)).toISOString(), first, last });

/** Phần sau giờ của lớp mẫu: quiz phân nhánh, sổ lỗi và các ô tự viết. */
function sampleAfter(before: Submission[]): Submission[] {
  const next = random(1896), blocks = LESSONS.B23.blocks.filter(block => block.stage === "sau" && !block.extra), nodes = (blocks.find(block => block.type === "branch") as BlockOf<"branch">).nodes;
  return Array.from({ length: SAMPLE_SIZE }, (_, index) => index + 1).filter(number => !ABSENT.has(number) && number % 9 !== 2).map(number => {
    const last: Record<string, string> = {};
    for (const node of nodes) {
      const right = next() < .72, wrong = node.first.options.findIndex((_, i) => i !== node.first.answer);
      last[qid("nhanh", node.first.id)] = String(right ? node.first.answer : wrong);
      if (!right) last[qid("nhanh", node.second.id)] = String(next() < .8 ? node.second.answer : node.second.options.findIndex((_, i) => i !== node.second.answer));
    }
    const wrong = mistakesOf(LESSONS.B23, { ...before.find(s => Number(s.student) === number)!, tries: {} });
    last["soloi.cau"] = wrong[Math.floor(next() * wrong.length)]?.id ?? "khong";
    last["phantu.dat"] = String(pickBy([.4, .46, .14], next()));
    for (const id of blocks.flatMap(requiredIds)) if (!(id in last)) last[id] = WRITTEN[id]?.[pickBy([.34, .28, .24, .14], next())] ?? String(2 + Math.floor(next() * 3));
    return row("sau", 8, number, { ...last }, last);
  });
}
export function sampleClass(): Submission[] {
  const lesson = LESSONS.B23, stage = "truoc" as const, blocks = lesson.blocks.filter(block => block.stage === stage && !block.extra);
  const items = blocks.flatMap(gradablesOf), next = random(2027);
  const hard = new Map(items.map(item => [item.id, .08 + next() * .5]));
  const decay = new Map(DECAY_CASES.map(item => [qid("alphabeta", item.id), item]));
  const answers = (item: Gradable, right: boolean) => {
    const known = decay.get(item.id);
    const list = known ? [`${known.child.a}/${known.child.z}`, `${known.parent.a}/${known.child.z}`, `${known.child.a}/${known.parent.z}`, `${known.parent.a - 4}/${known.parent.z - 2}`] : ["0", "1", "2", "3"].filter(value => item.show(value) !== value);
    const fit = list.filter(value => item.check(value) === right);
    return fit[Math.floor(next() ** 2 * fit.length)];
  };
  const guess = random(800);
  const before = Array.from({ length: SAMPLE_SIZE }, (_, index) => index + 1).filter(number => !ABSENT.has(number)).map(number => {
    const ability = next(), stops = ability < .12 ? 2 : blocks.length, first: Record<string, string> = {}, last: Record<string, string> = {};
    for (const block of blocks.slice(0, stops)) {
      for (const id of requiredIds(block)) last[id] = first[id] = "1";
      if (block.type === "video") last[qid(block.id, WATCHED)] = first[qid(block.id, WATCHED)] = number % 11 === 4 ? "chu" : "xem";
      for (const item of gradablesOf(block)) {
        const right = next() > hard.get(item.id)! * (1.35 - ability * .7), fixed = right || next() < .68;
        first[item.id] = answers(item, right);
        last[item.id] = fixed ? answers(item, true) : first[item.id];
      }
      if (block.type === "predict") for (const item of block.items) {
        const id = qid(block.id, item.id), { share, why } = GUESS[item.id], option = pickBy(share, guess());
        last[id] = first[id] = String(option);
        if (item.reason && why) last[`${id}.lido`] = first[`${id}.lido`] = why[option];
      }
      if (block.type === "goal") { last["muctieu.dieu"] = first["muctieu.dieu"] = String(pickBy([.3, .5, .2], guess())); last["muctieu.dat"] = first["muctieu.dat"] = SIGNS[pickBy([.3, .22, .28, .2], guess())]; }
      if (block.type === "ask") { last["hoi.cauhoi"] = first["hoi.cauhoi"] = QUESTIONS[Math.floor(next() ** 1.6 * QUESTIONS.length)]; last["hoi.dexuat"] = first["hoi.dexuat"] = PROPOSALS[Math.floor(next() ** 1.4 * PROPOSALS.length)]; }
    }
    return row("truoc", 3, number, first, last);
  });
  return [...before, ...sampleAfter(before)];
}
