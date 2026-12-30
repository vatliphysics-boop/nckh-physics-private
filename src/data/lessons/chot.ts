import type { LessonCode } from "@/lib/lesson/types";

/** Phần chốt kiến thức của từng hoạt động trên lớp, bám mục "Em đã học" của SGK Vật lí 12 Kết nối tri thức.
 * Web chiếu phần này cho lớp ghi vở; giáo án in đúng chữ này ở Bước 4, nên hai nơi luôn khớp nhau. Khoá là số hoạt động. */
export const CHOT: Record<LessonCode, Record<string, string[]>> = {
  B21: {
    "2.2": [
      "Phần lớn hạt α đi thẳng: phần lớn không gian trong nguyên tử là khoảng trống. Rất ít hạt bật ngược: điện tích dương và gần hết khối lượng tập trung ở một vùng rất nhỏ, gọi là hạt nhân.",
      "Mô hình hành tinh nguyên tử (Rutherford, 1911): hạt nhân mang điện dương ở tâm, các electron chuyển động xung quanh.",
    ],
    "2.3": [
      "Hạt nhân nhỏ hơn nguyên tử khoảng 10⁴ lần, bán kính cỡ 10⁻¹⁵ m đến 10⁻¹⁴ m.",
      "Công thức gần đúng: R = 1,2·10⁻¹⁵ · A^(1/3) (m), với A là số khối.",
      "Kết quả tính lớn hơn số ghi trong Bảng 21.1 trong trường hợp này. Cần đối chiếu cách xác định bán kính và giới hạn của công thức gần đúng.",
    ],
    "2.4": [
      "Hạt nhân gồm proton (điện tích +e) và neutron (không mang điện), gọi chung là nucleon.",
      "Số proton Z cho biết nguyên tố. Số khối A là tổng số nucleon: A = Z + N. Kí hiệu hạt nhân: ᴬ_Z X.",
      "Đơn vị khối lượng nguyên tử amu bằng 1/12 khối lượng nguyên tử carbon-12: 1 amu ≈ 1,66054·10⁻²⁷ kg. Mỗi nucleon nặng xấp xỉ 1 amu.",
    ],
    "2.5": [
      "Đồng vị là các hạt nhân có cùng số proton, khác số neutron. Hydrogen có ba đồng vị: ¹₁H, deuterium ²₁H và tritium ³₁H.",
      "Có đồng vị bền và đồng vị phóng xạ. Ví dụ ¹²₆C bền, ¹⁴₆C phóng xạ.",
      "Hai hạt nhân cùng số khối nhưng khác số proton thuộc hai nguyên tố khác nhau, không phải đồng vị của nhau.",
    ],
    "2.6": ["Số neutron N = A – Z. Số proton bằng điện tích hạt nhân chia cho e. Khối lượng hạt nhân tính theo amu gần bằng số khối A."],
  },
  B22: {
    "2.2": [
      "Lực hạt nhân là lực hút giữa các nucleon, rất mạnh nhưng chỉ tác dụng ở khoảng cách cỡ 10⁻¹⁵ m và không phụ thuộc điện tích. Nhờ lực này hạt nhân bền vững dù các proton đẩy nhau.",
      "Độ hụt khối: Δm = Z·m_p + (A – Z)·m_n – m_X.",
      "Năng lượng liên kết: E_lk = Δm·c², là năng lượng tối thiểu để tách hạt nhân thành các nucleon rời, bằng năng lượng toả ra khi các nucleon ghép lại.",
    ],
    "2.3": [
      "E = mc² cho biết khối lượng và năng lượng tương ứng với nhau: 1 amu·c² = 931,5 MeV.",
      "Khi tạo hạt nhân, số nucleon không đổi, khối lượng nghỉ của hệ giảm ứng với năng lượng toả ra.",
    ],
    "2.4": [
      "Năng lượng liên kết riêng E_lkr = E_lk/A là năng lượng liên kết tính cho một nucleon. Giá trị này càng lớn thì các nucleon liên kết càng chặt trên trung bình. Không suy ra trực tiếp chu kì bán rã.",
      "Không so độ bền vững bằng năng lượng liên kết E_lk của cả hạt nhân.",
    ],
    "2.5": [
      "Đồ thị tăng nhanh ở vùng hạt nhân nhẹ, đạt đỉnh khoảng 8,8 MeV/nucleon ở gần sắt rồi giảm chậm: các hạt nhân có số khối trung bình bền vững nhất.",
      "Hạt nhân nhẹ ghép lại hoặc hạt nhân nặng vỡ ra đều tạo hạt nhân bền vững hơn nên toả năng lượng.",
    ],
    "2.6": [
      "Phản ứng hạt nhân là quá trình biến đổi từ hạt nhân này thành hạt nhân khác. Có hai loại: phản ứng kích thích (phải có hạt khác bắn vào) và phản ứng tự phát (hạt nhân không bền vững tự phân rã).",
      "Trong phản ứng hạt nhân, số nucleon (số khối) và điện tích được bảo toàn. Khối lượng nghỉ không bảo toàn.",
    ],
    "2.7": [
      "Phân hạch: một hạt nhân nặng vỡ thành hai hạt nhân nhẹ hơn, kèm vài neutron. Các neutron này có thể gây phân hạch tiếp theo, tạo thành phản ứng dây chuyền.",
      "Tổng hợp hạt nhân: hai hay nhiều hạt nhân nhẹ ghép thành hạt nhân nặng hơn, cần nhiệt độ cỡ 10⁷ đến 10⁸ K để thắng lực đẩy tĩnh điện.",
      "Cả hai đều toả năng lượng vì sản phẩm có năng lượng liên kết riêng lớn hơn.",
    ],
    "2.8": ["Mỗi phân hạch ²³⁵U toả khoảng 200 MeV. Phân hạch hết 1 kg ²³⁵U toả khoảng 8,2·10¹³ J, bằng đốt khoảng 2 700 tấn than."],
  },
  B23: {
    "2.2": [
      "Phóng xạ là hiện tượng hạt nhân không bền vững (hạt nhân mẹ) tự phát biến đổi thành hạt nhân khác (hạt nhân con) và phát ra tia phóng xạ. Trong điều kiện thông thường, nhiệt độ và áp suất hầu như không ảnh hưởng đến tốc độ phân rã.",
      "Sự phân rã của từng hạt nhân là ngẫu nhiên. Số lượng rất lớn hạt nhân thì tuân theo quy luật: sau mỗi chu kì bán rã còn khoảng một nửa.",
    ],
    "2.3": [
      "Chu kì bán rã T là thời gian để số hạt nhân mẹ còn lại giảm trung bình còn một nửa.",
      "Định luật phóng xạ: N = N₀·2^(–t/T) = N₀e^(–λt). Hằng số phóng xạ λ = ln2/T đặc trưng cho từng đồng vị.",
      "Viết chung: x = x₀e^(–λt), với x là số hạt chưa phân rã, độ phóng xạ hoặc tốc độ đếm trung bình đã trừ phông khi hiệu suất ghi không đổi.",
    ],
    "2.4": [
      "Độ phóng xạ H là tốc độ phân rã trung bình tại thời điểm xét: H = λN = H₀e^(–λt). Đơn vị becquerel: 1 Bq = 1 phân rã/giây; đơn vị curi: 1 Ci = 3,7·10¹⁰ Bq.",
      "Các bước giải: xem đề cho số còn lại hay số đã phân rã; so với chu kì bán rã; đổi đơn vị rồi mới thay số.",
      "Số đếm của máy phải trừ phông nền trước khi tính.",
    ],
    "2.5": [
      "Tia α là hạt nhân ⁴₂He: ion hoá mạnh, chỉ đi được vài xentimét trong không khí, tờ giấy chặn được. Phân rã α làm A giảm 4, Z giảm 2.",
      "Tia β là electron (β⁻) hoặc positron (β⁺): đâm xuyên mạnh hơn tia α, nhôm đủ dày có thể chặn tuỳ năng lượng. A giữ nguyên, Z tăng 1 (β⁻) hoặc giảm 1 (β⁺).",
      "Tia γ là sóng điện từ, không mang điện: đâm xuyên mạnh nhất, tấm chì dày chỉ làm yếu dần. A và Z giữ nguyên.",
    ],
    "2.6": [
      "Biển ba cánh đen trên nền vàng báo nơi có nguồn phóng xạ hoặc thiết bị phát bức xạ.",
      "Ba nguyên tắc an toàn: giảm thời gian ở gần nguồn; tăng khoảng cách (với nguồn điểm, cùng thời gian và không có vật cản, xa gấp đôi thì liều xấp xỉ một phần tư); dùng vật che chắn phù hợp.",
      "Tia α đâm xuyên kém nhưng rất nguy hiểm khi chất phóng xạ vào trong cơ thể.",
    ],
  },
  B24: {
    "2.2": [
      "Phân hạch sinh nhiệt, nhiệt hoá hơi nước, hơi quay tua-bin, tua-bin kéo máy phát điện. Thanh điều khiển hấp thụ neutron để trung bình mỗi phân hạch chỉ có một neutron gây phân hạch tiếp theo.",
      "Chu trình thứ nhất mang nhiệt từ lõi lò ra, có thể chứa chất phóng xạ. Chu trình thứ hai hoá hơi, quay tua-bin. Nước làm mát ngưng tụ hơi. Trong mô hình lò nước áp lực đang xét, ba dòng nước tách biệt khi hệ thống vận hành bình thường.",
      "Cột trắng ở tháp làm mát gồm các giọt nước ngưng tụ. Chỉ nhìn màu sắc không thể đánh giá mức bức xạ.",
    ],
    "2.3": [
      "Nhà máy điện hạt nhân dùng rất ít nhiên liệu, không trực tiếp thải CO₂ khi phát điện và chạy liên tục được lâu.",
      "Đổi lại, việc xử lí chất thải phức tạp và tốn kém. Nhiều đồng vị trong nhiên liệu đã dùng có chu kì bán rã dài (⁹⁰Sr, ¹³⁷Cs khoảng 30 năm) nên phải cất giữ hàng trăm năm.",
    ],
    "2.4": [
      "Y học hạt nhân: theo dõi dược chất phóng xạ trong cơ thể để chẩn đoán, dùng tia phóng xạ diệt tế bào ung thư.",
      "Công nghệ sinh học và thực phẩm: gây đột biến để tạo giống cây mới, đánh dấu phóng xạ, chiếu xạ diệt vi sinh vật để bảo quản.",
      "Công nghiệp: đo độ dày, dò khuyết tật mối hàn, tìm chỗ rò của ống ngầm.",
      "Ứng dụng nào cũng có hai mặt: xạ trị có thể ảnh hưởng tế bào lành; thực phẩm chiếu xạ giữ được lâu nhưng có thể đổi màu, mùi vị và giá cao hơn. Mọi ứng dụng đều phải bảo đảm an toàn phóng xạ.",
    ],
    "2.5": ["Đánh giá một dự án phải nêu cả lợi ích, giới hạn và điều kiện an toàn. Mỗi ý cần có căn cứ và nguồn."],
    "2.6": [
      "Bị chiếu xạ: tia đi qua vật, vật không trở thành nguồn phóng xạ. Nhiễm phóng xạ: chất phóng xạ bám vào hoặc lọt vào trong vật và tiếp tục phát tia.",
      "Dược chất phóng xạ thường dùng đồng vị chu kì bán rã ngắn (¹⁸F khoảng 110 phút) nên phải tiêm và chụp đúng giờ.",
    ],
  },
  B25: {
    "2.2": [
      "Đọc chu kì bán rã trên đồ thị H(t): tìm thời điểm H còn một nửa giá trị ban đầu.",
      "Số liệu đo có thể lệch khỏi đường lí thuyết. Ghi lại chỗ lệch, tìm nguyên nhân, không xoá số liệu; đo và trừ phông nền trước khi tính.",
    ],
    "2.3": [
      "Thời gian phân rã: t = T·log₂(N₀/N) = T·log₂(H₀/H). Thời gian bằng số nguyên lần T thì chỉ cần chia đôi liên tiếp. Kết quả luôn đi kèm giả thiết.",
      "Carbon-14 chỉ dùng để định tuổi vật có nguồn gốc sinh vật. Nguồn phóng xạ yếu dần theo thời gian nên phải chỉnh máy, chiếu lâu hơn hoặc thay nguồn.",
    ],
    "2.4": [
      "Mạch của chương: cấu trúc hạt nhân, năng lượng liên kết, phản ứng hạt nhân, phóng xạ, ứng dụng và an toàn.",
      "Hạt nhân: A = Z + N; R = 1,2·10⁻¹⁵ · A^(1/3) (m). Năng lượng liên kết: Δm = Z·m_p + (A – Z)·m_n – m_X; E_lk = Δm·c²; so độ bền vững bằng E_lkr = E_lk/A.",
      "Phóng xạ: N = N₀·2^(–t/T) = N₀e^(–λt); λ = ln2/T; H = λN. Phản ứng hạt nhân: số nucleon và điện tích được bảo toàn.",
    ],
  },
};
