import type { LessonCode } from "@/lib/lesson/types";
import alt from "./minh-hoa.json";

/** Hình minh hoạ vẽ bằng bộ hình của phim, xem scripts/phim-hoat-hinh/minh-hoa.mjs. */
export type ArtName = keyof typeof alt;
export const ART_ALT: Record<ArtName, string> = alt;
export const artSrc = (name: ArtName, small = false) => `/minh-hoa/${small ? "nho/" : ""}${name}.webp`;

export const COVER: Record<LessonCode, ArtName> = { B21: "bia-21", B22: "bia-22", B23: "bia-23", B24: "bia-24", B25: "bia-25" };

/** Hình của từng câu hỏi, khoá là "mã bài.mã hoạt động.mã câu". */
const ITEM: Record<string, ArtName> = {
  "B21.dudoan.lavang": "la-vang", "B21.dudoan.kichthuoc": "san-van-dong", "B21.dudoan.carbon": "than-chi-go",
  "B21.quiz.q1": "man-quan-sat", "B21.quiz.q2": "alpha-lech", "B21.quiz.q3": "ki-hieu", "B21.quiz.q4": "ki-hieu", "B21.quiz.q5": "dong-vi", "B21.quiz.q6": "nguyen-tu",
  "B21.mohinh.thomson": "thomson", "B21.mohinh.rutherford": "rutherford", "B21.kichthuoc.vienbi": "san-van-dong", "B21.kichthuoc.nhom": "nhom", "B21.kichthuoc.urani": "urani-bang",
  "B21.kihieu.iot": "tuyen-giap", "B21.kihieu.c14": "mau-go", "B21.kihieu.f18": "pet",
  "B22.dudoan.can": "can-bon-hat", "B22.dudoan.tach": "tach-hat-nhan", "B22.dudoan.ben": "so-ben",
  "B22.quiz.q1": "phan-ung", "B22.quiz.q2": "hoa-hoc-hat-nhan", "B22.quiz.q3": "do-hut-khoi", "B22.quiz.q4": "so-ben", "B22.quiz.q5": "can-bang-n14", "B22.quiz.q6": "mat-troi",
  "B22.canhatnhan.dm": "do-hut-khoi", "B22.canhatnhan.elk": "nang-luong", "B22.canhatnhan.elkr": "chia-deu", "B22.emc2.bienmat": "bai-dang", "B22.emc2.vien": "vien-phan",
  "B22.bangben.fe": "sat", "B22.bangben.u": "uranium", "B22.bangben.o": "oxy", "B22.nangluong.mo": "phan-hach", "B22.nangluong.than": "than-da",
  "B23.dudoan.muoi": "muoi-hat", "B23.dudoan.tamtram": "tam-tram-hat", "B23.dudoan.songlau": "song-lau",
  "B23.quiz.q1": "nung-nong", "B23.quiz.q2": "tam-tram-hat", "B23.quiz.q3": "hai-duong", "B23.quiz.q4": "hai-mau", "B23.quiz.q5": "iot-lich", "B23.quiz.q6": "phan-con-lai",
  "B23.baitap.oxy": "pet", "B23.baitap.flo": "pet", "B23.baitap.iot": "tuyen-giap", "B23.baitap.phong": "may-dem",
  "B23.tinhhuong.benhvien": "benh-vien", "B23.tinhhuong.vatla": "phe-lieu", "B23.tinhhuong.nguoinha": "ba-va-chau",
  "B24.dudoan.tuabin": "nha-may", "B24.dudoan.khoi": "thap-lam-mat", "B24.dudoan.traicay": "trai-cay",
  "B24.quiz.q1": "nha-may", "B24.quiz.q2": "day-chuyen", "B24.quiz.q3": "thap-lam-mat", "B24.quiz.q4": "chup-tim", "B24.quiz.q5": "sieu-thi", "B24.quiz.q6": "hai-mat",
  "B24.nhamay.nhiet": "cong-suat", "B24.nhamay.khoiluong": "mot-nam", "B24.tinhhuong.sieuthi": "sieu-thi", "B24.tinhhuong.pet": "pet",
  "B25.dudoan.khoang": "bang-so-do", "B25.dudoan.duongcong": "bang-so-do",
  "B25.quiz.q1": "alpha-lech", "B25.quiz.q2": "tinh-dien-ke", "B25.quiz.q3": "phan-hach", "B25.quiz.q4": "coban", "B25.quiz.q5": "hai-duong", "B25.quiz.q6": "fdg",
  "B25.baitap.go": "mau-go", "B25.baitap.coban": "coban", "B25.vandung.chieuxa": "chieu-xa",
  "B21.nhanh.bangchung": "man-quan-sat", "B21.nhanh.tile": "nguyen-tu", "B21.nhanh.doc": "dong-vi",
  "B22.nhanh.khoiluong": "do-hut-khoi", "B22.nhanh.benvung": "so-ben", "B22.nhanh.canbang2": "phan-hach", "B22.nhanh.loai": "phan-hach-tong-hop",
  "B23.nhanh.ngaunhien": "muoi-hat", "B23.nhanh.conlai": "phan-con-lai", "B23.nhanh.phuongtrinh": "phan-ra", "B23.nhanh.hoatdo": "may-dem", "B23.nhanh.antoan": "benh-vien",
  "B24.nhanh.chuoi": "nha-may", "B24.nhanh.daychuyen": "lo-phan-ung", "B24.nhanh.nhiem": "sieu-thi",
  "B25.nhanh.b21": "ki-hieu", "B25.nhanh.b22": "so-ben", "B25.nhanh.b23": "phan-con-lai", "B25.nhanh.b24": "coban",
};
/** Hình đại diện của từng hoạt động, dùng ở danh sách bước và kho học liệu. */
const BLOCK: Record<string, ArtName> = {
  "B21.dudoan": "la-vang", "B21.phim": "bia-21", "B21.tanxa": "alpha-lech", "B21.mohinh": "thomson", "B21.kichthuoc": "san-van-dong", "B21.dunghat": "dung-hat-nhan", "B21.the": "dong-vi", "B21.kihieu": "ki-hieu", "B21.lichsu": "dong-thoi-gian",
  "B22.dudoan": "can-bon-hat", "B22.phim": "bia-22", "B22.lienket": "truc-lien-ket", "B22.canhatnhan": "do-hut-khoi", "B22.emc2": "vien-phan", "B22.bangben": "so-ben", "B22.vungbe": "do-thi-lien-ket", "B22.canbang": "can-bang-n14", "B22.phanhach": "phan-hach-tong-hop", "B22.nangluong": "than-da", "B22.infographic": "mat-troi",
  "B23.dudoan": "muoi-hat", "B23.phim": "bia-23", "B23.alphabeta": "phan-ra", "B23.nhieulan": "tam-tram-hat", "B23.dothi": "duong-phan-ra", "B23.baitap": "may-dem", "B23.the": "ba-tia", "B23.tinhhuong": "benh-vien", "B23.infographic": "infographic-tia",
  "B24.dudoan": "thap-lam-mat", "B24.phim": "bia-24", "B24.lo": "lo-phan-ung", "B24.bavong": "nha-may", "B24.nhamay": "mot-nam", "B24.bando": "so-do-tu-duy", "B24.hoidong": "hoi-dong", "B24.tinhhuong": "sieu-thi", "B24.infographic": "cong-suat",
  "B25.dudoan": "bang-so-do", "B25.phim": "bia-25", "B25.sodo": "duong-phan-ra", "B25.baitap": "mau-go", "B25.trochoi": "dau-truong", "B25.vandung": "chieu-xa",
};
const SHARED: Record<string, ArtName> = { muctieu: "muc-tieu", soloi: "so-loi", quiz: "quiz-nhanh", hoi: "gui-cau-hoi", nhanh: "re-nhanh", phantu: "phan-tu", baigiang: "bai-giang" };
export const itemArt = (code: LessonCode, block: string, item: string): ArtName | undefined => ITEM[`${code}.${block}.${item}`];
export const blockArt = (code: LessonCode, block: string): ArtName => BLOCK[`${code}.${block}`] ?? SHARED[block] ?? COVER[code];
