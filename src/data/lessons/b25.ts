import type { Lesson } from "@/lib/lesson/types";
import { askTeacher, film, lecture } from "./shared";

export const B25: Lesson = {
  code: "B25",
  title: "Bài tập về vật lí hạt nhân",
  hook: "Một mẩu gỗ cổ, một máy xạ trị, một bảng số đo. Ba câu chuyện, cùng một công thức.",
  question: "Làm sao đọc được chu kì bán rã từ những con số đo thật, vốn không bao giờ đẹp?",
  pages: "119–122",
  periods: 1,
  goals: [
    "Vẽ được đồ thị từ bảng số đo và ước lượng chu kì bán rã.",
    "Giải được bài định tuổi bằng carbon-14 và bài dùng nguồn cobalt-60.",
    "Tự kiểm tra lại toàn chương và biết phần nào cần ôn.",
  ],
  minutes: { truoc: "25–30 phút", trong: "1 tiết", sau: "20 phút" },
  worksheet: "/learning/B25-worksheet.pdf",
  blocks: [
    {
      id: "dudoan", stage: "truoc", act: "1.2", type: "predict", kind: "cau-hoi", yc: ["YC11", "YC12"], sgk: "Bảng 25.1, tr. 121",
      title: "Phiếu dự đoán", minutes: 4,
      lead: "Một nguồn phóng xạ có độ phóng xạ 151 Bq lúc đầu, 85 Bq sau 30 giây, 55 Bq sau 60 giây.",
      product: "Phiếu dự đoán có lí do",
      teacher: "Câu 2 mở đầu cho phần bàn về sai số: số đo thật không nằm đúng trên đường cong.",
      items: [
        {
          id: "khoang", reason: true,
          prompt: "Chu kì bán rã của nguồn nằm trong khoảng nào?",
          options: ["Dưới 30 giây", "Từ 30 đến 60 giây", "Từ 60 đến 120 giây"],
          after: "Em sẽ đọc chính xác hơn trên đồ thị ở lớp.",
        },
        {
          id: "duongcong",
          prompt: "Nối tám điểm đo, em nghĩ chúng nằm đúng trên một đường cong đẹp không?",
          options: ["Có, vì định luật luôn đúng", "Không hẳn, vì đo thật có sai số và phông nền"],
          after: "Kiểm tra bằng cách tự vẽ.",
        },
      ],
    },
    film("B25",
      "Phim là một vụ án nhỏ: mẩu gỗ này bao nhiêu tuổi? Em là người tính.",
      "Dừng ở phép tính cuối để cả lớp cùng bấm máy nếu lớp yếu tính toán.",
      ["YC11", "YC12"], [
        {
          id: "ngunglay", slip: "Chưa hiểu nguyên tắc định tuổi bằng carbon-14",
          prompt: "Vì sao lượng carbon-14 trong gỗ chỉ bắt đầu giảm sau khi cây chết?",
          options: ["Vì cây chết thì carbon-14 mới phóng xạ", "Vì cây không lấy thêm carbon từ không khí nữa", "Vì gỗ khô nhẹ hơn"],
          answer: 1, explain: "Khi sống, cây liên tục lấy carbon mới nên tỉ lệ carbon-14 giữ ổn định. Chết rồi thì chỉ còn phân rã.",
        },
        {
          id: "motnua", slip: "Trừ đều một nửa số hạt ban đầu sau mỗi chu kì",
          prompt: "Mẩu gỗ còn một phần tư lượng carbon-14 lúc sống. Chu kì bán rã 5 730 năm. Gỗ khoảng bao nhiêu tuổi?",
          options: ["2 865 năm", "11 460 năm", "22 920 năm"],
          answer: 1, explain: "Một phần tư là hai chu kì: 2 × 5 730 = 11 460 năm.",
        },
        {
          id: "phong", slip: "Quên trừ phông nền khi dùng số đếm",
          prompt: "Máy đếm vẫn kêu khi không có mẫu nào bên cạnh. Trước khi tính, ta phải làm gì?",
          options: ["Trừ số đếm phông nền", "Nhân đôi số đếm", "Tắt máy đi"],
          answer: 0, explain: "Bức xạ tự nhiên có ở khắp nơi. Phải trừ phần đó ra khỏi số đếm.",
        },
        {
          id: "gioihan", slip: "Áp dụng carbon-14 cho mọi vật cổ",
          prompt: "Có thể dùng carbon-14 để tính tuổi một viên đá núi lửa không?",
          options: ["Có, vật nào cũng được", "Không, vì đá không từng sống và không lấy carbon từ không khí"],
          answer: 1, explain: "Carbon-14 chỉ dùng cho vật có nguồn gốc sinh vật và không quá già. Đá dùng đồng vị khác có chu kì dài hơn nhiều.",
        },
      ]),
    {
      id: "quiz", stage: "truoc", act: "1.3", type: "quiz", kind: "cau-hoi", yc: ["YC1", "YC7", "YC11", "YC12"], sgk: "tr. 119–122",
      title: "Sáu câu ôn cả chương", minutes: 8,
      lead: "Mỗi câu thuộc một phần khác nhau. Câu nào sai, em ghi lại tên bài để ôn.",
      product: "Kết quả quiz 6 câu",
      teacher: "Nhìn cột lỗi để chia nhóm ôn theo bài, thay vì ôn đều cả chương.",
      items: [
        {
          id: "q1", slip: "Nhầm lực làm lệch hạt α",
          prompt: "Lực nào làm đổi phương chuyển động của hạt α khi bắn vào lá vàng mỏng?",
          options: ["Lực hấp dẫn giữa hai hạt nhân", "Lực hạt nhân", "Lực đẩy tĩnh điện giữa hai hạt nhân mang điện dương", "Lực ma sát"],
          answer: 2, explain: "Bài 21. Hạt α và hạt nhân vàng đều mang điện dương nên đẩy nhau.",
        },
        {
          id: "q2", slip: "Chưa liên hệ khả năng ion hoá của tia phóng xạ",
          prompt: "Đưa mẫu phóng xạ lại gần tĩnh điện kế đã tích điện, kim tụt nhanh về 0. Vì sao?",
          options: ["Mẫu phóng xạ hút hết electron", "Tia phóng xạ ion hoá không khí, không khí dẫn điện nên điện tích thoát đi", "Kim bị nóng lên", "Mẫu phóng xạ có từ tính"],
          answer: 1, explain: "Bài 23. Tia phóng xạ tạo ra các ion trong không khí quanh tĩnh điện kế.",
        },
        {
          id: "q3", slip: "Cân bằng sai số khối hoặc điện tích",
          prompt: "²³⁵₉₂U hấp thụ một neutron, cuối cùng cho ¹⁴⁰₅₈Ce, ⁹⁴₄₀Zr, các neutron và các electron. Có bao nhiêu neutron sinh ra?",
          options: ["1", "2", "3", "6"],
          answer: 1, explain: "Bài 22. 236 – 140 – 94 = 2 neutron. Điện tích: 92 = 98 – 6 nên có 6 electron.",
        },
        {
          id: "q4", slip: "Trừ đều một nửa số hạt ban đầu sau mỗi chu kì",
          prompt: "Nguồn cobalt-60 có chu kì bán rã 5,3 năm. Sau 10,6 năm độ phóng xạ còn",
          options: ["0%", "25%", "50%", "75%"],
          answer: 1, explain: "Bài 23. Hai chu kì nên còn một phần tư.",
        },
        {
          id: "q5", slip: "Đọc sai chu kì bán rã trên đồ thị",
          prompt: "Trên cùng đồ thị H(t), đường A dốc xuống nhanh hơn đường B, hai đường cùng xuất phát từ một điểm. Nguồn nào có chu kì bán rã dài hơn?",
          options: ["Nguồn A", "Nguồn B", "Bằng nhau", "Không biết được"],
          answer: 1, explain: "Bài 23. Giảm chậm hơn thì cần nhiều thời gian hơn để còn một nửa.",
        },
        {
          id: "q6", slip: "Chưa vận dụng chu kì bán rã vào lịch dùng thuốc",
          prompt: "Hai bệnh nhân cùng cân nặng dùng chung một lô FDG chứa ¹⁸F (T = 110 phút). Người tiêm sau 60 phút cần lượng thuốc thế nào để có cùng độ phóng xạ?",
          options: ["Ít hơn", "Bằng nhau", "Nhiều hơn", "Không tiêm được nữa"],
          answer: 2, explain: "Bài 24. Thuốc đã giảm hoạt độ nên phải lấy nhiều hơn, khoảng 1,46 lần.",
        },
      ],
    },
    askTeacher(["YC11"], "Ví dụ: Em chưa biết khi nào dùng công thức mũ, khi nào chỉ cần chia đôi."),

    {
      id: "sodo", stage: "trong", act: "2.2", period: 1, type: "lab", lab: "measured-table", kind: "du-lieu", yc: ["YC11", "YC12"], sgk: "Bảng 25.1, tr. 121",
      title: "Xác định chu kì bán rã từ số liệu đo", minutes: 16,
      lead: "Đây là số đo in trong sách. Vẽ đồ thị, kẻ mức một nửa, đọc thời gian. Có thể tải bảng về để vẽ bằng Excel hoặc Google Sheets.",
      product: "Đồ thị, giá trị T và một câu về sai lệch",
      teacher: "Chấp nhận khoảng 36–42 s nếu cách làm hợp lí. Hỏi vì sao mấy điểm cuối nằm cao hơn đường lí thuyết: có thể do phông nền chưa trừ.",
    },
    {
      id: "baitap", stage: "trong", act: "2.3", period: 1, type: "exercises", kind: "cau-hoi", yc: ["YC10", "YC11"], sgk: "tr. 120–121",
      title: "Mẩu gỗ cổ và nguồn xạ trị", minutes: 12,
      lead: "Mỗi nhóm nhận một bài, giải xong đổi phiếu để kiểm tra chéo.",
      product: "Lời giải có giả thiết ghi rõ",
      teacher: "Yêu cầu ghi giả thiết: máy đếm hết mọi phân rã, không có phông nền.",
      items: [
        {
          id: "go", title: "Tuổi của mẩu gỗ", source: "SGK tr. 121",
          context: "Mẩu gỗ chứa 25 g carbon, ghi nhận 240 phân rã mỗi phút. ¹⁴C có T = 5 730 năm. Lúc cây còn sống, 25 g carbon chứa 1,255·10¹² hạt ¹⁴C.",
          ask: "Mẩu gỗ khoảng bao nhiêu năm tuổi?",
          answer: 1529, tolerance: 40, unit: "năm", slip: "Chưa dùng được x = x₀e^(–λt) khi thời gian không chẵn chu kì",
          hints: ["Độ phóng xạ hiện nay H = 240 : 60 = 4 Bq. Tính N = H/λ, nhớ đổi T ra giây.", "λ = 0,693/(5 730 × 365 × 86 400) ≈ 3,836·10⁻¹² s⁻¹ nên N ≈ 1,043·10¹² hạt."],
          solution: "t = T·log₂(N₀/N) = 5 730 × log₂(1,255 : 1,043) ≈ 5 730 × 0,267 ≈ 1 530 năm.",
        },
        {
          id: "coban", title: "Lịch bảo dưỡng máy xạ trị", source: "Theo ví dụ SGK tr. 120",
          context: "Máy dùng nguồn ⁶⁰Co có T = 5,3 năm. Máy phải được chỉnh lại trước khi độ phóng xạ giảm 7%.",
          ask: "Sau bao nhiêu tháng thì độ phóng xạ giảm 7%? Lấy một chữ số thập phân.",
          answer: 6.7, tolerance: 0.15, unit: "tháng", slip: "Nhầm số hạt còn lại với số hạt đã phân rã",
          hints: ["Giảm 7% nghĩa là còn 93%.", "t = 5,3 × log₂(1 : 0,93) năm, rồi nhân 12."],
          solution: "t = 5,3 × 0,1047 ≈ 0,555 năm ≈ 6,7 tháng. Vì vậy nên chỉnh máy 6 tháng một lần.",
        },
      ],
    },
    {
      id: "trochoi", stage: "trong", act: "2.4", period: 1, type: "group", tool: "game", kind: "tro-choi", yc: ["YC5", "YC6", "YC7"], sgk: "Cả chương",
      title: "Trò chơi ôn tập: Đấu trường hạt nhân", minutes: 14,
      lead: "Chia lớp thành 2 đến 4 đội. Chọn ô, trả lời, ghi điểm. Đội khác được cướp điểm nếu trả lời sai.",
      product: "Bảng điểm và ba lỗi cả lớp hay mắc",
      teacher: "Sau mỗi câu, mời một bạn giải thích trong 20 giây. Trò chơi dùng một máy chiếu, không cần điện thoại.",
    },

    {
      id: "vandung", stage: "sau", act: "3.1", type: "exercises", kind: "cau-hoi", yc: ["YC11"], sgk: "tr. 122",
      title: "Thời gian chiếu xạ khi nguồn yếu đi", minutes: 6,
      lead: "Bài vận dụng của sách, chuyện có thật.",
      product: "Lời giải có lập luận tỉ lệ",
      teacher: "Điểm khó là lập luận: nguồn yếu đi nên phải chiếu lâu hơn, thời gian tỉ lệ nghịch với độ phóng xạ.",
      items: [
        {
          id: "chieuxa", title: "Nguồn cobalt yếu dần", source: "SGK tr. 122",
          context: "Tháng 1/2022, chiếu xạ một xe thuốc đông y mất 150 phút. Trung tâm vẫn dùng nguồn ⁶⁰Co ấy, T = 5,3 năm.",
          ask: "Tháng 6/2024 (sau 29 tháng), chiếu lượng thuốc như vậy mất bao nhiêu phút?",
          answer: 206, tolerance: 4, unit: "phút", slip: "Chưa lập được quan hệ tỉ lệ nghịch giữa thời gian chiếu và độ phóng xạ",
          hints: ["Nguồn còn bao nhiêu phần? Đổi 29 tháng ra năm.", "Độ phóng xạ còn 2^(–29/63,6) ≈ 0,729 lần. Thời gian chiếu phải tăng 1/0,729 lần."],
          solution: "t' = 150 : 0,729 ≈ 206 phút, tức gần 3 giờ rưỡi.",
        },
      ],
    },
    {
      id: "nhanh", stage: "sau", act: "3.1", type: "branch", kind: "cau-hoi", yc: ["YC2", "YC6", "YC11", "YC13"],
      title: "Quiz phân nhánh ôn chương", minutes: 8,
      lead: "Bốn câu, bốn bài. Sai câu nào, em được dẫn về đúng bài ấy.",
      product: "Danh sách bài cần ôn trước khi kiểm tra",
      teacher: "Dùng danh sách này để giao bài ôn riêng cho từng nhóm.",
      nodes: [
        {
          id: "b21", skill: "Bài 21: kí hiệu hạt nhân",
          first: {
            id: "n1", slip: "Nhầm số khối với số proton hoặc số neutron",
            prompt: "Hạt nhân ⁶⁰₂₇Co có",
            options: ["27 proton, 33 neutron", "33 proton, 27 neutron", "27 proton, 60 neutron"],
            answer: 0, explain: "N = 60 – 27 = 33.",
          },
          repair: { title: "Về bài 21", text: "Số dưới là số proton. Số trên là tổng proton và neutron.", goto: "/bai-hoc/B21?giai-doan=trong#kihieu", gotoLabel: "Mở phần đọc kí hiệu ở bài 21" },
          second: {
            id: "n1b", slip: "Nhầm số khối với số proton hoặc số neutron",
            prompt: "Hạt nhân có 53 proton, 78 neutron có số khối",
            options: ["25", "78", "131"],
            answer: 2, explain: "53 + 78 = 131, đó là iodine-131.",
          },
        },
        {
          id: "b22", skill: "Bài 22: năng lượng liên kết",
          first: {
            id: "n2", slip: "So độ bền bằng tổng năng lượng liên kết",
            prompt: "Để so độ bền vững của hai hạt nhân cần tính",
            options: ["E_lk", "E_lk/A", "Δm·A"],
            answer: 1, explain: "Phải chia cho số nucleon.",
          },
          repair: { title: "Về bài 22", text: "Xem lại bảng so sánh sắt và uranium.", goto: "/bai-hoc/B22?giai-doan=trong#bangben", gotoLabel: "Mở phần độ bền vững ở bài 22" },
          second: {
            id: "n2b", slip: "So độ bền bằng tổng năng lượng liên kết",
            prompt: "Hạt nhân A = 100 có E_lk = 850 MeV. Năng lượng liên kết riêng là",
            options: ["8,5 MeV/nucleon", "85 000 MeV/nucleon", "750 MeV/nucleon"],
            answer: 0, explain: "850 : 100 = 8,5.",
          },
        },
        {
          id: "b23", skill: "Bài 23: định luật phóng xạ",
          first: {
            id: "n3", slip: "Nhầm số hạt còn lại với số hạt đã phân rã",
            prompt: "Sau 2 chu kì bán rã, số hạt đã phân rã bằng mấy lần số hạt còn lại?",
            options: ["1 lần", "2 lần", "3 lần"],
            answer: 2, explain: "Đã phân rã 3/4, còn lại 1/4. Tỉ số là 3.",
          },
          repair: { title: "Về bài 23", text: "Lập bảng còn lại và đã phân rã theo từng chu kì.", goto: "/bai-hoc/B23?giai-doan=trong#baitap", gotoLabel: "Mở phần bài toán ở bài 23" },
          second: {
            id: "n3b", slip: "Nhầm số hạt còn lại với số hạt đã phân rã",
            prompt: "Số hạt đã phân rã gấp 7 lần số hạt còn lại. Mẫu đã qua mấy chu kì?",
            options: ["2 chu kì", "3 chu kì", "7 chu kì"],
            answer: 1, explain: "Còn lại 1/8 nên đã qua 3 chu kì.",
          },
        },
        {
          id: "b24", skill: "Bài 24: ứng dụng",
          first: {
            id: "n4", slip: "Chưa rõ vì sao dùng tia γ để chụp ảnh trong cơ thể",
            prompt: "Vì sao xạ trị từ bên ngoài dùng nguồn phát tia γ thay vì tia α?",
            options: ["Tia γ rẻ hơn", "Tia α không xuyên được qua da để tới khối u bên trong", "Tia α không ion hoá"],
            answer: 1, explain: "Tia α bị lớp da ngoài chặn lại.",
          },
          repair: { title: "Về bài 24", text: "Xem lại các ứng dụng và loại tia đi kèm.", goto: "/bai-hoc/B24?giai-doan=trong#tinhhuong", gotoLabel: "Mở phần tình huống ở bài 24" },
          second: {
            id: "n4b", slip: "Nhầm khả năng đâm xuyên của α, β, γ",
            prompt: "Phòng máy xạ trị xây tường bê tông rất dày để",
            options: ["Chặn tia α", "Làm yếu tia γ", "Giữ nhiệt độ phòng"],
            answer: 1, explain: "Tia γ đâm xuyên mạnh nên cần bê tông dày hoặc chì.",
          },
        },
      ],
    },
    {
      id: "phantu", stage: "sau", act: "3.2", type: "reflect", kind: "cau-hoi", yc: ["YC11"], recall: ["dudoan.khoang", "dudoan.khoang.lido", "dudoan.duongcong"],
      title: "Phản tư và kế hoạch ôn tập", minutes: 6,
      lead: "Viết ngắn thôi, nhưng cụ thể.",
      product: "Kế hoạch ôn tập của riêng em",
      teacher: "So với phản tư ở bài 21 để thấy học sinh nêu bằng chứng cụ thể hơn chưa.",
      prompts: [
        { id: "bangchung", label: "Trong cả chương, mô phỏng hoặc số liệu nào làm em đổi cách hiểu nhiều nhất?", hint: "" },
        { id: "kehoach", label: "Trước bài kiểm tra, em sẽ ôn phần nào trước, bằng cách nào, trong bao lâu?", hint: "Ví dụ: ôn bài 22 trong 20 phút, làm lại ba bước cân helium không nhìn lời giải." },
      ],
      self: [
        { id: "th1", label: "Em đặt được mục tiêu học rõ ràng" },
        { id: "th3", label: "Em lên được kế hoạch có thời gian cụ thể" },
        { id: "th9", label: "Em đổi cách học khi cách cũ không hiệu quả" },
      ],
    },
    { ...lecture("B25", "sau", ["YC11"], "Bảng 25.1, tr. 121"), extra: true },
  ],
};
