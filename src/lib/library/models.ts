import type { Stage } from "@/lib/lesson/types";
import { KINDS, type Entry, type KindId, type Level } from "./kinds";
import { newPick, type Pick, type Plan } from "./plan";

/** Chọn món cho một bước. count 0: món cũng hợp bước ấy nên kho lọc ra, nhưng không tự ghép vào bài. part: phần của bài học trên web, sau dấu # trong đường dẫn. words: chỉ lấy câu hỏi khái niệm, bỏ câu tính toán. */
type Take = { kind: KindId; count: number; minutes?: number; level?: Level; part?: string; words?: true };
export type ModelStep = { stage: Stage; name: string; how: string; take: Take[] };
export type Model = { name: string; line: string; when: string; care: string; steps: ModelStep[]; proof: string; sources: { text: string; href: string }[] };
const doi = (id: string) => `https://doi.org/${id}`, film = { kind: "e", count: 1, minutes: 12, part: "phim" } as const, part = (name: string, minutes: number): Take => ({ kind: "e", count: 1, minutes, part: name });

/**
 * Mười hai kiểu lớp học đảo ngược đã có nghiên cứu. Đây là gợi ý để thầy cô chọn hoặc trộn, không phải quy trình bắt buộc.
 * Câu “proof” chỉ ghi điều bài báo nêu, kể cả khi chứng cứ còn mỏng; nguồn đã đối chiếu tóm tắt và DOI.
 */
export const MODELS = {
  "co-ban": {
    name: "Đảo ngược cơ bản", line: "Ở nhà xem trước, lên lớp làm bài và hỏi.", when: "Lần đầu thử, hoặc muốn giữ tiết học đơn giản.", care: "Đừng giảng lại cả phim. Chỉ nói vào chỗ nhiều em còn sai.",
    steps: [
      { stage: "truoc", name: "Xem trước", how: "Học sinh xem phim, trả lời lúc phim dừng, rồi làm vài câu kiểm tra.", take: [film, part("quiz", 6), { kind: "k", count: 0 }, { kind: "a", count: 0 }] },
      { stage: "trong", name: "Khởi động", how: "Một câu hỏi, một hình hoặc một chuyện ngắn để biết lớp đã xem tới đâu.", take: [{ kind: "m", count: 1 }, { kind: "i", count: 0 }, { kind: "p", count: 0 }, { kind: "j", count: 0 }] },
      { stage: "trong", name: "Luyện tập", how: "Làm theo cặp hoặc nhóm. Thầy cô đi quanh lớp, giúp nhóm bị kẹt.", take: [{ kind: "n", count: 3 }, { kind: "b", count: 1 }, { kind: "l", count: 2 }, { kind: "d", count: 1 }, { kind: "f", count: 0 }] },
      { stage: "trong", name: "Chốt", how: "Thầy cô chốt lại ý chính, mỗi em viết phiếu ra về.", take: [{ kind: "r", count: 1 }] },
      { stage: "sau", name: "Làm thêm", how: "Vài câu tự luyện, sai câu nào xem lại đúng chỗ ấy.", take: [{ kind: "s", count: 2 }, { kind: "d", count: 1 }] },
    ],
    proof: "Tổng hợp 114 nghiên cứu: kết quả học tăng nhẹ so với dạy thường, tăng rõ hơn khi vẫn giữ đủ giờ trên lớp và có câu hỏi kiểm tra. Ở phổ thông, kết quả từ ngang bằng tới tốt hơn.",
    sources: [{ text: "van Alten và cộng sự, 2019", href: doi("10.1016/j.edurev.2019.05.003") }, { text: "Låg và Sæle, 2019", href: doi("10.1177/2332858419870489") }, { text: "Lo và Hew, 2017, bậc phổ thông", href: doi("10.1186/s41039-016-0044-2") }],
  },
  "tu-theo-doi": {
    name: "Tự học có theo dõi", line: "Em đặt mục tiêu, dự đoán, tự chấm, rồi lập kế hoạch sửa.", when: "Muốn rèn năng lực tự học. Năm bài trên web đang dạy theo kiểu này.", care: "Em tự quản lí còn yếu thì được lợi ít hơn. Thầy cô hỏi thăm các em ấy từ trước giờ học.",
    steps: [
      { stage: "truoc", name: "Đặt mục tiêu, dự đoán", how: "Mỗi em ghi điều muốn chắc nhất và đoán trước câu trả lời.", take: [part("muctieu", 3), part("dudoan", 5)] },
      { stage: "truoc", name: "Xem và tự kiểm", how: "Xem phim, làm vài câu kiểm tra, ghi điều chưa rõ để hỏi thầy cô.", take: [film, part("quiz", 6), part("hoi", 4), { kind: "a", count: 0 }] },
      { stage: "trong", name: "Chữa chỗ sai", how: "Bắt đầu từ câu nhiều em sai nhất. Nhóm tìm lỗi rồi nói cách sửa.", take: [{ kind: "l", count: 2 }, { kind: "n", count: 2 }, { kind: "b", count: 1 }, { kind: "t", count: 1 }, { kind: "f", count: 0 }] },
      { stage: "trong", name: "Nhìn lại", how: "So với dự đoán ban đầu: đã đổi ý ở đâu, vì bằng chứng nào?", take: [{ kind: "d", count: 2 }, { kind: "r", count: 1 }, { kind: "v", count: 0 }] },
      { stage: "sau", name: "Tự chấm, lập kế hoạch", how: "Xem sổ lỗi, viết phản tư, chọn một việc sẽ làm khác đi.", take: [part("soloi", 5), part("phantu", 5), { kind: "s", count: 1 }] },
    ],
    proof: "Ở một trường tiểu học, lớp Toán đảo ngược có đặt mục tiêu và tự đánh giá đạt điểm cao hơn, tự tin hơn lớp đảo ngược thường. Em vốn tự quản lí tốt tiến bộ rõ, em yếu thì chưa rõ.",
    sources: [{ text: "Lai và Hwang, 2016", href: doi("10.1016/j.compedu.2016.05.006") }],
  },
  "dat-roi-di-tiep": {
    name: "Đạt rồi mới đi tiếp", line: "Mỗi em học theo tốc độ của mình, đạt chặng này mới sang chặng sau.", when: "Lớp chênh lệch trình độ nhiều.", care: "Tốn thời gian hơn dạy cả lớp cùng lúc. Đặt hạn cuối, và giao câu khó hơn cho em đạt sớm.",
    steps: [
      { stage: "truoc", name: "Xem trước", how: "Xem phim, đọc vài thẻ khái niệm, làm vài câu kiểm tra.", take: [film, { kind: "k", count: 3 }] },
      { stage: "trong", name: "Chặng 1, câu dễ", how: "Đúng hết thì sang chặng 2. Sai câu nào thì xem lại đúng phần ấy trong phim.", take: [{ kind: "n", count: 3, level: "B", minutes: 3 }, { kind: "h", count: 0 }] },
      { stage: "trong", name: "Chặng 2, câu vừa", how: "Thầy cô ngồi với nhóm còn ở chặng 1.", take: [{ kind: "n", count: 2, level: "H", minutes: 3 }, { kind: "p", count: 1, minutes: 3 }, { kind: "d", count: 1, level: "H", minutes: 4 }] },
      { stage: "trong", name: "Chặng 3, câu khó", how: "Em nào xong thì làm người giúp bạn.", take: [{ kind: "s", count: 2, level: "V", minutes: 4 }, { kind: "t", count: 1 }, { kind: "w", count: 0 }, { kind: "f", count: 0 }] },
      { stage: "trong", name: "Chốt", how: "Cả lớp xem lại câu nhiều em phải làm lại nhất, mỗi em viết phiếu ra về.", take: [{ kind: "r", count: 1 }] },
      { stage: "sau", name: "Chưa đạt thì làm lại", how: "Câu khác, cùng ý. Lần này đạt cũng tính như đạt.", take: [part("nhanh", 8), { kind: "d", count: 1, level: "B" }, { kind: "a", count: 0 }] },
    ],
    proof: "Tổng hợp 108 nghiên cứu về dạy theo mức thành thạo: điểm thi tăng, rõ hơn ở học sinh yếu, nhưng có thể mất nhiều giờ hơn.",
    sources: [{ text: "Kulik và cộng sự, 1990", href: doi("10.3102/00346543060002265") }, { text: "Bergmann và Sams, bài Flipping for Mastery", href: "https://ascd.org/el/articles/flipping-for-mastery" }],
  },
  "theo-cap": {
    name: "Hỏi đáp theo cặp", line: "Chiếu câu hỏi, từng em chọn, bàn với bạn, rồi chọn lại.", when: "Cả lớp hay hiểu lầm một khái niệm. Học sinh không cần máy.", care: "Khoảng 30–70% chọn đúng lần đầu thì cho bàn. Ít hơn thì giảng lại, nhiều hơn thì sang câu khác.",
    steps: [
      { stage: "truoc", name: "Xem và gửi thắc mắc", how: "Các em gửi điều chưa rõ trước giờ. Thầy cô đọc rồi chọn câu hỏi cho tiết học.", take: [film, part("hoi", 4), { kind: "a", count: 0 }] },
      { stage: "trong", name: "Câu hỏi khái niệm", how: "Mỗi câu khoảng sáu phút: chọn một mình, bàn với bạn chọn khác mình, chọn lại, thầy cô chốt.", take: [{ kind: "n", count: 5, level: "H", minutes: 6, words: true }, { kind: "i", count: 0 }, { kind: "j", count: 0 }] },
      { stage: "trong", name: "Chốt", how: "Thầy cô chốt chỗ hay nhầm, cả lớp tìm lỗi trong một lời giải.", take: [{ kind: "l", count: 2 }, { kind: "r", count: 1 }] },
      { stage: "sau", name: "Kiểm lại", how: "Vài câu ngắn cùng khái niệm, làm một mình.", take: [{ kind: "d", count: 2 }] },
    ],
    proof: "Mười năm số liệu ở các lớp Vật lí đại cương tại Harvard: sinh viên hiểu khái niệm và giải bài tập định lượng đều tốt hơn.",
    sources: [{ text: "Crouch và Mazur, 2001", href: doi("10.1119/1.1374249") }, { text: "Novak và cộng sự, 1999, sách Just-in-Time Teaching", href: doi("10.1119/1.19159") }],
  },
  "thu-suc": {
    name: "Thử sức trước, học sau", line: "Cho làm bài khó khi chưa học, về nhà xem phim, lên lớp sửa.", when: "Khái niệm dễ hiểu hời hợt, như chu kì bán rã hay độ hụt khối.", care: "Nói trước là được phép sai và không chấm điểm. Đừng chữa ngay hôm ấy.",
    steps: [
      { stage: "truoc", name: "Thử sức, cuối tiết trước", how: "Nhóm tự tìm cách làm trong mười lăm phút. Giữ lại bài làm.", take: [{ kind: "b", count: 1 }, { kind: "o", count: 0 }] },
      { stage: "truoc", name: "Xem giải thích ở nhà", how: "Xem phim, tự tìm chỗ bài làm hôm trước còn thiếu.", take: [film, { kind: "a", count: 0 }] },
      { stage: "trong", name: "So các cách làm", how: "Đặt hai, ba bài làm cạnh nhau. Bài nào gần đúng, thiếu gì?", take: [{ kind: "m", count: 1 }, { kind: "l", count: 2 }] },
      { stage: "trong", name: "Thầy cô chốt", how: "Giảng ngắn, nối thẳng vào chỗ các em đã vướng.", take: [{ kind: "i", count: 1, minutes: 5 }, { kind: "n", count: 2 }] },
      { stage: "trong", name: "Làm lại", how: "Mở lại bài đầu và làm thêm một bài mới.", take: [{ kind: "t", count: 1 }, { kind: "s", count: 2 }, { kind: "r", count: 1 }, { kind: "f", count: 0 }] },
      { stage: "sau", name: "Phản hồi", how: "Thầy cô ghi một dòng góp ý cho mỗi nhóm.", take: [{ kind: "s", count: 1 }, { kind: "d", count: 1 }] },
    ],
    proof: "Phân tích 173 nghiên cứu đề xuất trình tự: thử, xem giải thích, sửa, phản hồi; và lưu ý thầy cô vẫn cần giảng chốt trên lớp. Ở một trường tại Hồng Kông, lớp thử sức trước hiểu khái niệm tốt hơn lớp đảo ngược thường.",
    sources: [{ text: "Kapur và cộng sự, 2022", href: doi("10.3389/feduc.2022.956416") }, { text: "Song và Kapur, 2017", href: doi("10.3929/ethz-b-000128354") }],
  },
  "tai-lop": {
    name: "Đảo ngay tại lớp", line: "Không giao xem ở nhà. Trong lớp chia trạm, một trạm xem phim.", when: "Nhiều em không có máy hoặc mạng ở nhà.", care: "Mỗi trạm một tờ hướng dẫn. Trạm xem nên có tai nghe để các trạm khác không bị ồn.",
    steps: [
      { stage: "trong", name: "Trạm xem", how: "Cả nhóm xem một video bài giảng, dừng sau mỗi phần để ghi một ý.", take: [{ kind: "a", count: 1, minutes: 10 }] },
      { stage: "trong", name: "Trạm làm", how: "Một máy cho cả nhóm: đoán trước rồi mới chạy.", take: [{ kind: "o", count: 1, minutes: 10 }, { kind: "x", count: 0 }] },
      { stage: "trong", name: "Trạm hỏi", how: "Thầy cô ngồi ở trạm này, chữa bài cho từng nhóm.", take: [{ kind: "n", count: 3 }, { kind: "l", count: 1 }, { kind: "j", count: 0 }] },
      { stage: "trong", name: "Cả lớp chốt", how: "Các trạm báo lại một điều vừa học, rồi chơi một ván ngắn.", take: [{ kind: "g", count: 1 }, { kind: "r", count: 1 }] },
      { stage: "sau", name: "Làm thêm", how: "Vài câu ngắn trên giấy, không cần mạng.", take: [{ kind: "s", count: 1 }] },
    ],
    proof: "Chứng cứ còn mỏng: chủ yếu là kinh nghiệm giáo viên, và một khảo sát 150 học sinh Vật lí ở Malaysia cho ý kiến tích cực. Nên thử một tiết rồi hỏi lại lớp.",
    sources: [{ text: "Govindaraj và Silverajah, 2017", href: doi("10.1145/3175536.3175543") }, { text: "Gonzalez, Edutopia", href: "https://www.edutopia.org/blog/flipped-classroom-in-class-version-jennifer-gonzalez" }],
  },
  "du-an": {
    name: "Theo vấn đề, dự án", line: "Nhóm nhận một chuyện có thật, tự tìm kiến thức để giải quyết.", when: "Bài 24, hoặc cuối chương khi lớp đã có nền.", care: "Khi về nhà, các em thường yếu khâu tự theo dõi. Chia việc thành mốc nhỏ và hỏi thăm giữa chừng.",
    steps: [
      { stage: "truoc", name: "Nhận chuyện, tìm hiểu", how: "Đọc chuyện và ghi ra: đã biết gì, còn thiếu gì?", take: [{ kind: "c", count: 1 }, { kind: "k", count: 3 }, film, { kind: "y", count: 0 }] },
      { stage: "trong", name: "Nhóm bàn cách giải", how: "Mỗi kết luận phải chỉ vào một con số hoặc một nguồn.", take: [{ kind: "t", count: 1, minutes: 10 }, { kind: "b", count: 1 }] },
      { stage: "trong", name: "Tranh luận, góp ý", how: "Nhóm khác hỏi, nhóm trình bày trả lời.", take: [{ kind: "v", count: 1 }, { kind: "r", count: 1 }] },
      { stage: "sau", name: "Làm sản phẩm", how: "Ba mốc nhỏ: dàn ý, bản nháp, bản cuối.", take: [{ kind: "w", count: 1 }] },
    ],
    proof: "Theo dõi 30 sinh viên: làm chung trên lớp thì đặt mục tiêu và tìm trợ giúp tốt, về nhà thì khâu tự theo dõi còn thấp. Đây là nghiên cứu nhỏ, chưa so với lớp đối chứng.",
    sources: [{ text: "Çakıroğlu và Öztürk, 2017", href: doi("10.30191/ets.201701_20(1).0028") }, { text: "Tawfik và Lilly, 2015", href: doi("10.1007/s10758-015-9262-8") }],
  },
  "tro-choi": {
    name: "Có trò chơi", line: "Ở nhà xem trước và tích điểm, lên lớp thi đua theo nhóm.", when: "Lớp uể oải, hoặc tiết ôn tập.", care: "Điểm thưởng để vui, không tính vào điểm môn. Dành năm phút cuối để chốt kiến thức.",
    steps: [
      { stage: "truoc", name: "Xem và tích điểm", how: "Xem phim, mỗi câu đúng được một điểm cho nhóm.", take: [film, { kind: "n", count: 3 }] },
      { stage: "trong", name: "Thi đua", how: "Chơi ván ngắn. Mỗi nhóm cử người trả lời luân phiên.", take: [{ kind: "g", count: 2, minutes: 12 }, { kind: "h", count: 0 }, { kind: "k", count: 0 }] },
      { stage: "trong", name: "Vòng tăng tốc", how: "Câu nhanh, giơ thẻ A, B, C, D. Đúng phải nói được lí do mới có điểm.", take: [{ kind: "n", count: 4 }, { kind: "p", count: 1 }, { kind: "j", count: 0 }] },
      { stage: "trong", name: "Chốt", how: "Xem lại câu cả lớp sai nhiều nhất.", take: [{ kind: "l", count: 1 }, { kind: "r", count: 1 }] },
      { stage: "sau", name: "Gỡ điểm", how: "Ai còn sai thì làm thêm để gỡ điểm cho nhóm.", take: [{ kind: "s", count: 2 }] },
    ],
    proof: "Với 61 sinh viên học Vật lí, nhóm có trò chơi hứng thú hơn và điểm cao hơn nhóm đảo ngược không trò chơi. Một thí nghiệm khác với 205 sinh viên cũng thấy hứng thú tăng.",
    sources: [{ text: "Aşıksoy, 2018", href: doi("10.1007/s11135-017-0597-1") }, { text: "Sailer và Sailer, 2021", href: doi("10.1111/bjet.12948") }],
  },
  "kham-pha": {
    name: "Khám phá năm bước", line: "Tò mò, tự thử, giải thích, vận dụng, nhìn lại.", when: "Muốn học sinh tự rút ra quy luật từ mô phỏng hoặc đồ làm thử.", care: "Bước nhìn lại hay bị bỏ quên. Chừa ít nhất năm phút.",
    steps: [
      { stage: "truoc", name: "Tò mò", how: "Một chuyện lạ hoặc một thí nghiệm cũ. Hỏi mà chưa trả lời.", take: [{ kind: "y", count: 1 }, { kind: "m", count: 1 }, { kind: "c", count: 0 }] },
      { stage: "truoc", name: "Tự thử", how: "Ghi dự đoán, chạy mô phỏng ba lần, ghi điều nhìn thấy.", take: [{ kind: "o", count: 1 }, { kind: "x", count: 0 }] },
      { stage: "truoc", name: "Đối chiếu", how: "Thử xong mới xem phim, so lời giải thích với điều mình đã ghi.", take: [film, { kind: "a", count: 0 }] },
      { stage: "trong", name: "Giải thích", how: "Các nhóm nói quy luật mình tìm ra, rồi thầy cô gọi tên khái niệm.", take: [{ kind: "i", count: 1, minutes: 6 }, { kind: "n", count: 3, words: true }] },
      { stage: "trong", name: "Vận dụng", how: "Dùng quy luật ấy cho số liệu mới và một chuyện có thật.", take: [{ kind: "b", count: 1 }, { kind: "t", count: 1 }] },
      { stage: "trong", name: "Nhìn lại", how: "Dự đoán đầu tiên sai ở đâu? Bằng chứng nào làm em đổi ý?", take: [{ kind: "l", count: 1 }, { kind: "r", count: 1 }] },
      { stage: "sau", name: "Mở rộng", how: "Vài câu tự luyện, em nào thích thì tìm hiểu thêm.", take: [{ kind: "s", count: 2 }, { kind: "z", count: 0 }] },
    ],
    proof: "Ở Việt Nam, nhóm của cô Nguyễn Thị Nhị đã đề xuất quy trình dạy học khám phá theo lớp học đảo ngược cho môn Vật lí. Ở Síp, kiểu này đã dùng tại năm trường tiểu học. Khi thử với giáo viên Toán trung học, bản kế hoạch hay thiếu bước đánh giá.",
    sources: [{ text: "Trần Thị Hương Xuân, Nguyễn Bảo Hoàng Thanh, Nguyễn Thị Nhị, 2024", href: doi("10.34238/tnu-jst.9222") }, { text: "Loizou và Lee, 2020", href: doi("10.25304/rlt.v28.2287") }, { text: "Schallert-Vallaster và cộng sự, 2022", href: doi("10.1007/s10763-021-10167-0") }],
  },
  "hoc-doi": {
    name: "Học theo đội", line: "Làm một mình, làm lại theo đội, rồi các đội cùng giải một bài.", when: "Lớp đông, muốn em nào cũng phải nghĩ và phải nói.", care: "Em yếu dễ dựa vào bạn. Cho làm một mình và nộp trước, rồi mới làm theo đội. Giữ nguyên đội trong vài tuần.",
    steps: [
      { stage: "truoc", name: "Chuẩn bị", how: "Xem phim và đọc vài thẻ khái niệm, vì vào lớp là kiểm tra ngay.", take: [film, { kind: "k", count: 3 }, { kind: "a", count: 0 }] },
      { stage: "trong", name: "Kiểm tra hai lượt", how: "Mỗi em làm một mình rồi nộp. Cả đội làm lại đúng các câu ấy và thống nhất một đáp án.", take: [{ kind: "n", count: 5, minutes: 3 }] },
      { stage: "trong", name: "Gỡ chỗ còn sai", how: "Đội nào chưa phục thì nêu lí do. Thầy cô chỉ giảng câu nhiều đội sai.", take: [{ kind: "l", count: 1 }, { kind: "i", count: 0 }] },
      { stage: "trong", name: "Bài toán chung", how: "Mọi đội giải cùng một bài, giơ đáp án cùng lúc, rồi bảo vệ cách làm.", take: [{ kind: "t", count: 1 }, { kind: "f", count: 1 }, { kind: "b", count: 0 }, { kind: "v", count: 0 }] },
      { stage: "trong", name: "Chốt", how: "Thầy cô chốt ý chính, mỗi em viết phiếu ra về.", take: [{ kind: "r", count: 1 }] },
      { stage: "sau", name: "Tự kiểm lại", how: "Vài câu làm một mình, để biết mình đã thật sự hiểu chưa.", take: [{ kind: "d", count: 2 }, { kind: "s", count: 1 }] },
    ],
    proof: "Thí nghiệm ngẫu nhiên ở 26 lớp 11 môn Xã hội tại Mĩ: lớp học theo đội nắm nội dung tốt hơn một chút, nhưng nhóm có điểm đầu vào thấp chưa được lợi. Tổng hợp 17 nghiên cứu, phần lớn ở đại học, cho hiệu quả trung bình, đội ít người thì tốt hơn.",
    sources: [{ text: "Wanzek và cộng sự, 2014", href: doi("10.1080/19345747.2013.836765") }, { text: "Swanson và cộng sự, 2019", href: doi("10.1177/1469787417731201") }],
  },
  "day-lai": {
    name: "Học sinh dạy lại", line: "Mỗi nhóm nhận một phần, soạn bài rồi dạy cho nhóm khác.", when: "Lớp mạnh dạn, hoặc bài có nhiều phần rời nhau như bài 24.", care: "Nhóm soạn sai thì bạn học sai theo. Xem bài soạn trước khi cho dạy, và chừa vài phút để chữa.",
    steps: [
      { stage: "truoc", name: "Nhận phần", how: "Cả lớp xem phim. Mỗi nhóm nhận thêm một phần để chuẩn bị dạy lại.", take: [film, { kind: "k", count: 2 }, { kind: "a", count: 0 }, { kind: "y", count: 0 }, { kind: "c", count: 0 }] },
      { stage: "trong", name: "Nhóm soạn bài", how: "Nhóm dùng mô phỏng, đồ vật hoặc số liệu để soạn phần dạy năm phút.", take: [{ kind: "o", count: 1, minutes: 10 }, { kind: "b", count: 0 }, { kind: "x", count: 0 }, { kind: "h", count: 0 }] },
      { stage: "trong", name: "Dạy cho bạn", how: "Mỗi nhóm cử người sang nhóm khác dạy. Người học phải hỏi lại ít nhất một câu.", take: [{ kind: "f", count: 2 }, { kind: "i", count: 1, minutes: 4 }] },
      { stage: "trong", name: "Người học làm thử", how: "Người học làm vài câu. Sai nhiều thì nhóm dạy giảng lại.", take: [{ kind: "n", count: 3 }, { kind: "j", count: 1 }, { kind: "p", count: 0 }] },
      { stage: "trong", name: "Chốt", how: "Thầy cô chữa chỗ dạy chưa đúng, mỗi em viết phiếu ra về.", take: [{ kind: "r", count: 1 }, { kind: "l", count: 0 }] },
      { stage: "sau", name: "Làm học liệu của nhóm", how: "Quay video ngắn, vẽ tranh hoặc viết bài để dạy lớp khác.", take: [{ kind: "w", count: 1 }] },
    ],
    proof: "Tổng hợp 28 nghiên cứu: chuẩn bị để dạy người khác giúp nắm kiến thức tốt hơn tự học, dạy thật còn tốt hơn nữa, nhất là khi có hỏi đáp. Ở bốn trường trung học tại Nigeria, lớp Vật lí đảo ngược học theo nhóm có kết quả và độ nhớ tốt hơn.",
    sources: [{ text: "Kobayashi, 2019", href: doi("10.1111/jpr.12221") }, { text: "Gambari và cộng sự, 2025", href: doi("10.15294/ijcets.v13i1.13835") }],
  },
  "tranh-luan": {
    name: "Thảo luận, tranh luận", line: "Ở nhà tìm căn cứ, lên lớp chia hai phe và nói bằng số liệu.", when: "Bài có chuyện đời sống còn nhiều ý kiến, như an toàn phóng xạ và điện hạt nhân.", care: "Dễ thành cãi nhau theo cảm tính. Ý kiến nào cũng phải kèm một con số hoặc một nguồn. Chấm lập luận, không chấm phe.",
    steps: [
      { stage: "truoc", name: "Tìm căn cứ", how: "Xem phim, đọc chuyện, ghi sẵn ba con số sẽ dùng.", take: [film, { kind: "c", count: 1 }, { kind: "h", count: 0 }, { kind: "k", count: 0 }, { kind: "a", count: 0 }] },
      { stage: "trong", name: "Nắm chắc số liệu", how: "Vài câu ngắn để cả hai phe cùng hiểu đúng kiến thức.", take: [{ kind: "n", count: 3 }, { kind: "i", count: 1 }, { kind: "b", count: 0 }] },
      { stage: "trong", name: "Tranh luận", how: "Chia hai phe, nói luân phiên, mỗi lượt một phút. Hết một đề tài thì đổi phe.", take: [{ kind: "v", count: 2, minutes: 13 }] },
      { stage: "trong", name: "Kết luận theo bằng chứng", how: "Lớp chọn căn cứ mạnh nhất của mỗi phe. Thầy cô chốt phần kiến thức.", take: [{ kind: "r", count: 1 }, { kind: "l", count: 0 }] },
      { stage: "sau", name: "Viết ý kiến", how: "Viết một đoạn: em nghiêng về phía nào, vì số liệu nào?", take: [{ kind: "f", count: 1 }, { kind: "t", count: 1 }] },
    ],
    proof: "Với 182 học sinh trung học cơ sở ở Indonesia, lớp đảo ngược có bàn chuyện khoa học trong đời sống phát triển tư duy phản biện và thái độ khoa học tốt hơn lớp dạy thường. Chưa có nghiên cứu riêng cho chương hạt nhân, nên thử một tiết rồi hỏi lại lớp.",
    sources: [{ text: "Sugrah và cộng sự, 2023", href: doi("10.31129/LUMAT.11.1.1856") }],
  },
} satisfies Record<string, Model>;
export type ModelId = keyof typeof MODELS;
export const MODEL_IDS = Object.keys(MODELS) as ModelId[];
export const isModel = (id: unknown): id is ModelId => typeof id === "string" && Object.prototype.hasOwnProperty.call(MODELS, id);
/** Các bước của một kiểu dạy trong một giai đoạn, và bước mà món này đang đứng. */
export const stepsIn = (kieu: unknown, stage: Stage): ModelStep[] => isModel(kieu) ? (MODELS[kieu].steps as ModelStep[]).filter(s => s.stage === stage) : [];
export const stepOf = (kieu: unknown, pick?: Pick): ModelStep | undefined => pick?.step === undefined ? undefined : stepsIn(kieu, pick.stage)[pick.step];
/** Ba điều các tổng hợp nghiên cứu cùng nhắc, đúng cho cả mười hai kiểu. */
export const COMMON = ["Giữ đủ giờ trên lớp, đừng lấy phim thay cho tiết học.", "Có vài câu hỏi kiểm tra trước giờ, để biết em nào đã xem.", "Thầy cô vẫn phải chốt kiến thức. Chỉ thả cho thảo luận thì kết quả không hơn."];

/** Cách dùng từng dạng món theo từng kiểu dạy. */
export const WAYS: Partial<Record<KindId, Partial<Record<ModelId, string>>>> = {
  a: { "co-ban": "Giao xem ở nhà, hoặc để em vắng tiết học bù.", "tai-lop": "Đặt ở trạm xem: dừng sau mỗi phần, ghi một ý.", "thu-suc": "Chỉ chiếu sau khi các nhóm đã thử sức, để thấy mình thiếu gì.", "theo-cap": "Dừng ở phần “Đến lượt em”, từng cặp làm xong mới xem tiếp.", "tu-theo-doi": "Xem hết mỗi phần, tự viết một câu tóm tắt rồi mới xem phần sau.", "dat-roi-di-tiep": "Em nào chưa đạt thì xem lại đúng phần còn vướng.", "day-lai": "Cả lớp xem chung, mỗi nhóm ghi kĩ phần mình sẽ dạy." },
  o: { "kham-pha": "Ở nhà ghi dự đoán rồi chạy ba lần, lên lớp so kết quả.", "tai-lop": "Một trạm, mỗi nhóm mười phút, ghi lại một kết luận.", "thu-suc": "Cho thử trước khi học công thức, hỏi quy luật là gì.", "day-lai": "Nhóm vừa chạy mô phỏng vừa giảng cho bạn xem." },
  x: { "kham-pha": "Làm trước, rút quy luật sau. Chưa nói tên khái niệm.", "tai-lop": "Trạm không cần máy: soạn sẵn khay đồ và phiếu ghi." },
  i: { "theo-cap": "Từng em viết một câu về hình, rồi đổi cho bạn sửa.", "co-ban": "Mở đầu tiết: nhắc lại phần đã xem ở nhà bằng một hình.", "thu-suc": "Dùng lúc chốt, chỉ thẳng vào chỗ các em đã vướng.", "day-lai": "Nhóm giảng lại bằng đúng một hình, không đọc chữ." },
  h: { "tro-choi": "In làm thẻ bài: rút hai thẻ, hạt nào bền hơn thì thắng.", "dat-roi-di-tiep": "Mỗi em một thẻ, tính số neutron, đạt thì đổi thẻ khó hơn.", "tranh-luan": "Lấy số liệu trên thẻ làm căn cứ khi tranh luận." },
  y: { "kham-pha": "Xem hình động rồi hỏi: nếu là em, em thử cách nào?", "du-an": "Nhóm đóng vai nhà khoa học, trình bày bằng chứng trước hội đồng." },
  c: { "du-an": "Đọc ở nhà để có bối cảnh trước khi nhận nhiệm vụ.", "kham-pha": "Kể tới chỗ khó thì dừng, cho lớp đoán tiếp.", "tranh-luan": "Đọc ở nhà, gạch chân những con số có thể dùng làm căn cứ." },
  n: { "theo-cap": "Chọn một mình, bàn với bạn, chọn lại. Hợp nhất khi 30–70% đúng lần đầu.", "dat-roi-di-tiep": "Ba câu cùng mức làm một chặng: đúng cả ba mới đi tiếp.", "tu-theo-doi": "Tự ghi vì sao sai trước khi mở lời giải.", "hoc-doi": "Năm câu làm hai lượt: một mình, rồi cả đội thống nhất một đáp án.", "day-lai": "Nhóm dạy dùng để thử xem người học đã hiểu chưa." },
  d: { "theo-cap": "Mỗi bạn giữ hai ý, giải thích cho nhau rồi mới chốt.", "tu-theo-doi": "Tự chấm theo thang đề tốt nghiệp, đúng cả bốn ý mới trọn điểm.", "hoc-doi": "Làm một mình ở nhà, để biết mình hiểu thật hay chỉ theo đội." },
  s: { "dat-roi-di-tiep": "Câu cuối của một chặng. Sai thì làm câu tương tự.", "thu-suc": "Đưa ra trước khi học công thức, xem các em nghĩ ra cách nào." },
  f: { "co-ban": "Mỗi nhóm trình bày một ý trên bảng, nhóm khác chấm theo thang điểm.", "tu-theo-doi": "Tự chấm theo điểm ghi ở từng ý, rồi ghi lại ý nào mất điểm, vì sao.", "thu-suc": "Làm lại bài cũ sau khi đã học, sửa bằng bút khác màu.", "dat-roi-di-tiep": "Câu cuối của chặng khó. Đạt từ nửa số điểm thì đi tiếp.", "day-lai": "Mỗi nhóm nhận một câu, soạn cách giảng rồi dạy cho nhóm khác.", "hoc-doi": "Bài chung cho mọi đội, sau đó các đội chấm chéo." },
  j: { "co-ban": "Hai phút đầu giờ, để biết em nào đã xem phim.", "theo-cap": "Hai em một máy: thống nhất rồi mới chạm.", "tai-lop": "Trạm tự chấm: máy báo đúng sai, thầy cô chỉ ghé nhóm bị kẹt.", "tro-choi": "Hai đội hai màn hình, xong trước và đúng hết thì thắng." },
  p: { "tro-choi": "Hai đội thi tìm hạt còn thiếu, nói đúng lí do mới ghi điểm.", "co-ban": "Làm đầu tiết để biết em nào đã xem phim." },
  l: { "thu-suc": "Tìm lỗi ở bài này trước, rồi mới chữa bài của mình.", "tu-theo-doi": "Hỏi: em từng mắc lỗi này chưa, lần sau nhớ bằng cách nào?", "hoc-doi": "Đội nào chỉ đúng dòng sai trước thì giảng cho cả lớp." },
  m: { "kham-pha": "Hỏi rồi để đó, cuối tiết quay lại trả lời.", "thu-suc": "Viết câu trả lời ra giấy khi chưa học, giữ lại để so." },
  r: { "tu-theo-doi": "Viết cả điều chưa rõ. Thầy cô đọc để mở đầu tiết sau.", "co-ban": "Ba phút cuối giờ, đọc lướt để biết lớp vướng chỗ nào." },
  b: { "thu-suc": "Nhóm tự tìm quy luật trước khi học công thức.", "du-an": "Dùng làm chứng cứ: kết luận nào cũng phải chỉ vào số.", "co-ban": "Phần chính giữa tiết, thay cho bài tập trong sách." },
  k: { "co-ban": "Đọc ở nhà cùng với phim.", "tro-choi": "Đọc nghĩa, đội nào gọi đúng tên thì giữ thẻ." },
  t: { "du-an": "Đưa chuyện trước, kiến thức tìm sau.", "thu-suc": "Quyết định khi chưa học, học xong quyết định lại.", "hoc-doi": "Mọi đội cùng giải một tình huống, giơ câu trả lời cùng lúc.", "tranh-luan": "Viết ở nhà: chọn cách xử lí và nêu số liệu làm căn cứ." },
  v: { "du-an": "Hai bên chuẩn bị ở nhà, lên lớp chỉ tranh luận.", "tu-theo-doi": "Cuối buổi, mỗi em ghi ý kiến nào làm mình nghĩ lại.", "tranh-luan": "Phần chính của tiết: hai phe nói luân phiên, hết một đề tài thì đổi phe." },
  w: { "du-an": "Chia ba mốc: dàn ý, bản nháp, bản cuối.", "dat-roi-di-tiep": "Giao cho em đạt sớm, thay vì cho thêm bài tập.", "day-lai": "Sản phẩm của nhóm sau khi dạy: video, tranh hoặc bài viết cho lớp khác học." },
  g: { "tro-choi": "Chơi sau khi đã xem ở nhà, năm phút cuối chốt kiến thức.", "tai-lop": "Để cuối tiết, khi các trạm đã xong." },
  z: { "kham-pha": "Cho thử thêm ở nhà, lên lớp kể một điều mới thấy." },
};

const partOf = (entry: Entry) => entry.href?.split("#")[1] ?? "", SUMS = /bao nhiêu|tính|MeV|amu|Bq|kg|gấp \d|\d\s*(năm|ngày|giờ|giây|phút|lần|hạt)/i;
const suits = (entry: Entry, t: Take) => entry.kind === t.kind && (t.kind !== "e" || partOf(entry) === t.part) && (!t.level || entry.level === t.level) && (!t.words || !SUMS.test(entry.title));
/** Các bước của một kiểu dạy mà món này hợp. Rỗng là kiểu ấy không cần tới dạng món này. */
export const stepsFor = (entry: Entry, id: ModelId): ModelStep[] => MODELS[id].steps.filter(step => (step.take as Take[]).some(t => suits(entry, t)));
export const modelsFor = (entry: Entry): ModelId[] => MODEL_IDS.filter(id => stepsFor(entry, id).length > 0 || !!WAYS[entry.kind]?.[id]);

/** Ghép sẵn một bài theo kiểu dạy đã chọn. seed đổi thì ra bộ món khác. Thiếu món đúng mức thì nới mức. */
export function composeModel(entries: Entry[], lesson: number, id: ModelId, seed = 0): Plan {
  const used = new Set<string>(), topics = new Set<string>(), picks: Pick[] = [];
  const order = (x: string) => { let h = 2166136261 ^ ((seed + 1) * 2654435761); for (const c of x) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
  for (const step of MODELS[id].steps as ModelStep[]) for (const t of step.take) for (let i = 0; i < t.count; i++) {
    const free = entries.filter(e => !used.has(e.id)).sort((a, b) => order(a.id) - order(b.id)), here = (e: Entry) => e.lesson === lesson;
    /* Bài 25 là bài ôn nên lấy được món của cả chương. Bài khác thiếu dạng nào thì thay bằng câu hỏi của chính bài ấy, không mượn món lạc đề. */
    const pool = [free.filter(e => here(e) && suits(e, t)), free.filter(e => here(e) && suits(e, { ...t, level: undefined, words: undefined })), ...(t.kind === "e" ? [] : [free.filter(e => e.kind === t.kind && (e.lesson === 0 || lesson === 25)), free.filter(e => here(e) && e.kind === "n")])].find(p => p.length);
    if (!pool) continue;
    const next = pool.find(e => !topics.has(`${t.kind}${e.topic}`)) ?? pool[0];
    used.add(next.id); topics.add(`${t.kind}${next.topic}`); picks.push({ ...newPick(next.id), stage: step.stage, minutes: t.minutes ?? KINDS[t.kind].minutes });
  }
  return { name: `Bài ${lesson}: ${MODELS[id].name.toLowerCase()}`, picks, kieu: id };
}
