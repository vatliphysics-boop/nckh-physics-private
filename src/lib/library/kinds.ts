import type { ArtName } from "@/data/lessons/art";
import { MATERIAL_KINDS, type MaterialKind, type Stage } from "@/lib/lesson/types";

/** Các ngăn của kho: chín loại học liệu trong hd.docx, thêm tài liệu in và nguồn ngoài. */
export type Shelf = MaterialKind | "in" | "ngoai";
export const SHELVES: Record<Shelf, string> = { ...MATERIAL_KINDS, in: "Tài liệu in", ngoai: "Nguồn tham khảo ngoài" };
export const SHELF_ART: Record<Shelf, ArtName> = { "hoat-hinh": "bia-23", "mo-phong": "lo-phan-ung", infographic: "infographic-tia", "cau-hoi": "quiz-nhanh", "bai-giang": "bai-giang", "du-lieu": "duong-phan-ra", "tu-duy": "so-do-tu-duy", "dong-vai": "hoi-dong", "tro-choi": "dau-truong", in: "phieu-in", ngoai: "nguon-ngoai" };

type Kind = { name: string; shelf: Shelf; art: ArtName; stage: Stage; minutes: number; use: string };
/** Các dạng món trong kho. Chữ cái đứng đầu mã của món, ví dụ n312 là câu bốn lựa chọn số 12 của bài 23. */
export const KINDS = {
  e: { name: "Hoạt động trong bài học", shelf: "cau-hoi", art: "soan-ke-hoach", stage: "trong", minutes: 10, use: "Mở thẳng tới hoạt động trong bài học trên web." },
  a: { name: "Đoạn hoạt hình không lời", shelf: "hoat-hinh", art: "bia-22", stage: "trong", minutes: 2, use: "Chiếu lặp lại để thầy cô tự thuyết minh hoặc cho học sinh lồng tiếng." },
  o: { name: "Mô phỏng", shelf: "mo-phong", art: "lo-phan-ung", stage: "trong", minutes: 8, use: "Cho dự đoán trước, rồi mới chạy." },
  x: { name: "Làm thử với đồ dễ kiếm", shelf: "mo-phong", art: "muoi-hat", stage: "trong", minutes: 15, use: "Dùng khi thiếu máy, hoặc muốn học sinh tự tay làm." },
  i: { name: "Hình minh hoạ", shelf: "infographic", art: "nguyen-tu", stage: "trong", minutes: 3, use: "Chiếu lên, hỏi một câu, chưa giảng vội." },
  h: { name: "Thẻ hạt nhân", shelf: "infographic", art: "dung-hat-nhan", stage: "trong", minutes: 2, use: "In ra làm thẻ bài, hoặc lấy số liệu cho bài tập." },
  y: { name: "Nhà khoa học", shelf: "infographic", art: "dong-thoi-gian", stage: "truoc", minutes: 4, use: "Hỏi lớp: người này đã làm thí nghiệm gì, vì sao kết quả ấy đáng tin?" },
  c: { name: "Chuyện lịch sử", shelf: "infographic", art: "dong-thoi-gian", stage: "truoc", minutes: 4, use: "Kể đầu giờ hoặc giữa giờ khi lớp mệt." },
  n: { name: "Câu hỏi bốn lựa chọn", shelf: "cau-hoi", art: "quiz-nhanh", stage: "trong", minutes: 2, use: "Hỏi nhanh cả lớp bằng giơ tay hoặc thẻ A, B, C, D." },
  d: { name: "Câu đúng sai", shelf: "cau-hoi", art: "quiz-nhanh", stage: "trong", minutes: 3, use: "Theo dạng câu đúng sai của đề tốt nghiệp." },
  s: { name: "Câu trả lời ngắn", shelf: "cau-hoi", art: "luyen-de", stage: "sau", minutes: 3, use: "Theo dạng câu trả lời ngắn của đề tốt nghiệp." },
  f: { name: "Câu tự luận", shelf: "cau-hoi", art: "soan-ke-hoach", stage: "trong", minutes: 6, use: "Dùng cho phần tự luận của đề kiểm tra, hoặc cho nhóm trình bày trên bảng." },
  p: { name: "Phương trình phản ứng", shelf: "cau-hoi", art: "can-bang-n14", stage: "trong", minutes: 2, use: "Che một hạt, cho học sinh tìm số khối và điện tích." },
  l: { name: "Tìm lỗi trong lời giải", shelf: "cau-hoi", art: "so-loi", stage: "trong", minutes: 4, use: "Chiếu lời giải sai, cho nhóm chỉ ra đúng dòng sai." },
  m: { name: "Câu hỏi khởi động", shelf: "cau-hoi", art: "gui-cau-hoi", stage: "trong", minutes: 5, use: "Mở đầu tiết, để học sinh đoán và nêu lí do." },
  r: { name: "Phiếu ra về", shelf: "cau-hoi", art: "phan-tu", stage: "sau", minutes: 4, use: "Ba phút cuối giờ, mỗi em viết vài dòng rồi nộp." },
  b: { name: "Bộ số liệu", shelf: "du-lieu", art: "duong-phan-ra", stage: "trong", minutes: 15, use: "Cho nhóm vẽ đồ thị và rút ra kết luận." },
  k: { name: "Thẻ khái niệm", shelf: "tu-duy", art: "so-do-tu-duy", stage: "truoc", minutes: 1, use: "Ôn từ khoá, hoặc phát thẻ cho nhóm ghép sơ đồ tư duy." },
  t: { name: "Tình huống thực tế", shelf: "dong-vai", art: "benh-vien", stage: "trong", minutes: 8, use: "Nhóm đọc, bàn, trả lời từng câu hỏi." },
  v: { name: "Đề tài tranh luận", shelf: "dong-vai", art: "hai-mat", stage: "trong", minutes: 15, use: "Chia hai phe, mỗi ý kiến phải có căn cứ." },
  w: { name: "Nhiệm vụ nhóm", shelf: "dong-vai", art: "hoi-dong", stage: "sau", minutes: 45, use: "Giao về nhà, có sản phẩm nộp." },
  j: { name: "Ghép, xếp, điền", shelf: "tro-choi", art: "quiz-nhanh", stage: "trong", minutes: 4, use: "Học sinh chạm để ghép, máy chấm ngay. Chiếu lên thì mời từng em lên bảng ghép." },
  g: { name: "Trò chơi", shelf: "tro-choi", art: "dau-truong", stage: "trong", minutes: 10, use: "Ôn cuối tiết hoặc đổi không khí." },
  u: { name: "Tài liệu in", shelf: "in", art: "phieu-in", stage: "trong", minutes: 10, use: "Tải về và in." },
  q: { name: "Lời dặn, link, video", shelf: "ngoai", art: "soan-ke-hoach", stage: "truoc", minutes: 5, use: "Thầy cô tự viết hoặc dán link vào." },
  z: { name: "Trang ngoài", shelf: "ngoai", art: "nguon-ngoai", stage: "truoc", minutes: 10, use: "Mở trang của đơn vị khác, cần có mạng." },
} satisfies Record<string, Kind>;
export type KindId = keyof typeof KINDS;
export const KIND_IDS = Object.keys(KINDS) as KindId[];

export const LEVELS = { B: "Biết", H: "Hiểu", V: "Vận dụng" } as const;
export type Level = keyof typeof LEVELS;

/** Chủ đề nhỏ, theo mục của sách giáo khoa. Hình dùng cho món không có hình riêng. */
export const TOPICS = {
  "tan-xa": { name: "Thí nghiệm tán xạ hạt α", art: ["la-vang", "man-quan-sat", "alpha-lech", "rutherford", "bia-21"] },
  "mo-hinh": { name: "Mô hình nguyên tử", art: ["thomson", "nguyen-tu", "rutherford", "dong-thoi-gian"] },
  "cau-tao": { name: "Cấu tạo và kí hiệu hạt nhân", art: ["dung-hat-nhan", "ki-hieu", "nhom"] },
  "kich-thuoc": { name: "Kích thước và khối lượng", art: ["san-van-dong", "nhom", "urani-bang"] },
  "dong-vi": { name: "Đồng vị", art: ["dong-vi", "than-chi-go"] },
  "phan-ung": { name: "Phản ứng hạt nhân và bảo toàn", art: ["phan-ung", "hoa-hoc-hat-nhan", "can-bang-n14"] },
  "luc-hat-nhan": { name: "Lực hạt nhân", art: ["tach-hat-nhan", "nang-luong"] },
  "hut-khoi": { name: "Độ hụt khối, E = mc²", art: ["can-bon-hat", "do-hut-khoi", "vien-phan", "bai-dang", "bia-22"] },
  "lien-ket": { name: "Năng lượng liên kết", art: ["so-ben", "do-thi-lien-ket", "chia-deu", "nang-luong", "sat", "truc-lien-ket"] },
  "phan-hach": { name: "Phân hạch", art: ["phan-hach", "day-chuyen", "than-da", "uranium"] },
  "tong-hop": { name: "Tổng hợp hạt nhân", art: ["mat-troi", "phan-hach-tong-hop"] },
  "tu-phat": { name: "Tính tự phát và ngẫu nhiên", art: ["muoi-hat", "nung-nong", "song-lau", "bia-23"] },
  "ba-tia": { name: "Các loại tia và phân rã", art: ["ba-tia", "infographic-tia", "phan-ra"] },
  "chu-ki": { name: "Chu kì bán rã", art: ["tam-tram-hat", "hai-duong", "iot-lich", "phan-con-lai", "duong-phan-ra"] },
  "do-phong-xa": { name: "Độ phóng xạ", art: ["may-dem", "hai-mau"] },
  c14: { name: "Định tuổi bằng carbon-14", art: ["mau-go", "bia-25", "than-chi-go"] },
  "an-toan": { name: "An toàn phóng xạ", art: ["benh-vien", "phe-lieu", "ba-va-chau"] },
  "nha-may": { name: "Nhà máy điện hạt nhân", art: ["nha-may", "lo-phan-ung", "thap-lam-mat", "cong-suat", "hai-mat", "bia-24", "mot-nam"] },
  "y-hoc": { name: "Y học hạt nhân", art: ["pet", "chup-tim", "tuyen-giap", "coban", "fdg"] },
  "sinh-hoc": { name: "Thực phẩm và nông nghiệp", art: ["trai-cay", "sieu-thi", "chieu-xa"] },
  "cong-nghiep": { name: "Công nghiệp và nghiên cứu", art: ["so-do-tu-duy", "may-dem"] },
  "so-lieu": { name: "Xử lí số liệu", art: ["bang-so-do", "duong-phan-ra"] },
  "on-chuong": { name: "Ôn cả chương", art: ["dau-truong", "tinh-dien-ke", "hai-duong"] },
  "van-dung": { name: "Bài tập vận dụng", art: ["coban", "chieu-xa", "fdg", "bang-so-do"] },
} satisfies Record<string, { name: string; art: ArtName[] }>;
export type TopicId = keyof typeof TOPICS;

/** Một dòng trong mục lục của kho. Nội dung đầy đủ nằm ở /kho/<loại><bài>.json, chỉ tải khi cần. */
export type Entry = {
  id: string; kind: KindId; lesson: number; level: Level | ""; topic: TopicId | ""; title: string; about: string; art: string;
  /** Món mở ở trang khác: hoạt động trong bài, tài liệu in, trang ngoài. */
  href?: string; shelf: Shelf;
};
/** Tên dạng để hiện cho người dùng. Đoạn trích từ bài giảng có lời nên gọi khác đoạn hoạt hình không lời. */
export const kindName = ({ kind, shelf }: { kind: KindId; shelf?: Shelf | "" }) => kind === "a" && shelf === "bai-giang" ? "Đoạn bài giảng có lời" : KINDS[kind].name;
export const kindUse = ({ kind, shelf }: { kind: KindId; shelf?: Shelf | "" }) => kind === "a" && shelf === "bai-giang" ? "Giao xem trước ở nhà, hoặc chiếu trên lớp để nghe giảng đúng một ý rồi trả lời câu hỏi." : KINDS[kind].use;
export type RawEntry = [id: string, level: string, topic: string, art: string, title: string, about: string, href?: string, shelf?: string];
/** Số cuối của bài: 1 là bài 21, 0 là cả chương. */
export const lessonOf = (id: string) => id[1] === "0" ? 0 : 20 + Number(id[1]);
export const ID = /^[a-z][0-5]\d{2,3}$/;
export function readIndex(raw: RawEntry[]): Entry[] {
  return raw.map(([id, level, topic, art, title, about, href, shelf]) => {
    const kind = id[0] as KindId;
    return { id, kind, lesson: lessonOf(id), level: level as Level | "", topic: topic as TopicId | "", title, about, art, href, shelf: (shelf as Shelf | undefined) ?? KINDS[kind].shelf };
  });
}
export const fileOf = (id: string) => `/kho/${id.slice(0, 2)}.json`;
