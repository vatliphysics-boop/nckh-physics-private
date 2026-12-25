/** Câu đúng/sai do nhóm soạn, theo dạng thức phần II của đề thi tốt nghiệp: một tình huống, bốn ý.
 * Số liệu cố ý khác bài tập trong năm bài và khác đề đo VL-A/B của phần thực nghiệm. */
type Item = { id: string; topic: "B21" | "B22" | "B23" | "B24" | "B25"; level: string; prompt: string; statements: [string, boolean, string][] };
export const TRUE_FALSE: Item[] = [
  { id: "ds-21a", topic: "B21", level: "Hiểu", prompt: "Bắn chùm hạt α vào lá vàng rất mỏng trong buồng chân không.", statements: [
    ["Phần lớn hạt α đi gần như thẳng qua lá vàng.", true, "Phần lớn thể tích nguyên tử là khoảng trống."],
    ["Hạt α lệch hướng do lực hấp dẫn của hạt nhân vàng.", false, "Đó là lực đẩy tĩnh điện giữa hai điện tích dương."],
    ["Electron là nguyên nhân chính làm hạt α bật ngược.", false, "Electron nhẹ hơn hạt α hàng nghìn lần."],
    ["Có hạt α bật ngược chứng tỏ điện tích dương tập trung trong vùng rất nhỏ.", true, "Điện tích trải đều không tạo được lực đẩy đủ mạnh."]] },
  { id: "ds-21b", topic: "B21", level: "Biết", prompt: "Xét hai hạt nhân ³⁹₁₉K và ⁴⁰₁₉K.", statements: [
    ["⁴⁰₁₉K có 40 neutron.", false, "N = 40 – 19 = 21."],
    ["Hai hạt nhân có cùng số proton.", true, "Cùng Z = 19."],
    ["Chúng là hai đồng vị của cùng một nguyên tố.", true, "Cùng Z, khác N."],
    ["Điện tích hạt nhân của ⁴⁰₁₉K lớn hơn của ³⁹₁₉K.", false, "Điện tích phụ thuộc Z nên bằng nhau."]] },
  { id: "ds-22a", topic: "B22", level: "Vận dụng", prompt: "Hạt nhân ⁹₄Be có khối lượng 9,00999 amu. Cho m_p = 1,00728 amu; m_n = 1,00866 amu; 1 amu·c² = 931,5 MeV.", statements: [
    ["Khi tạo thành hạt nhân này, số nucleon giảm đi.", false, "Số nucleon vẫn là 9, chỉ khối lượng nghỉ của hệ giảm."],
    ["Tổng khối lượng các nucleon rời là 9,07242 amu.", true, "4 × 1,00728 + 5 × 1,00866 = 9,07242."],
    ["Năng lượng liên kết của hạt nhân khoảng 58,2 MeV.", true, "0,06243 × 931,5 ≈ 58,2."],
    ["Năng lượng liên kết riêng khoảng 14,5 MeV/nucleon.", false, "Phải chia cho 9 nucleon, được khoảng 6,46. Số 14,5 là do chia cho 4 proton."]] },
  { id: "ds-22b", topic: "B22", level: "Hiểu", prompt: "So sánh phân hạch uranium-235 và tổng hợp deuterium với tritium.", statements: [
    ["Cả hai phản ứng đều cần nhiệt độ hàng chục triệu độ.", false, "Chỉ tổng hợp hạt nhân cần nhiệt độ rất cao."],
    ["Trong cả hai phản ứng, tổng khối lượng nghỉ được bảo toàn.", false, "Khối lượng nghỉ giảm ứng với năng lượng toả ra."],
    ["Trong cả hai phản ứng, tổng số nucleon được bảo toàn.", true, "Đó là định luật bảo toàn số nucleon."],
    ["Cả hai toả năng lượng vì sản phẩm có năng lượng liên kết riêng lớn hơn.", true, "Nucleon trong sản phẩm liên kết chặt hơn nên phần năng lượng chênh lệch toả ra."]] },
  { id: "ds-23a", topic: "B23", level: "Hiểu", prompt: "Một mẫu có 4800 hạt nhân phóng xạ cùng loại, chu kì bán rã 10 phút.", statements: [
    ["Đun nóng mẫu không làm chu kì bán rã thay đổi.", true, "Phân rã là quá trình tự phát trong hạt nhân."],
    ["Ta biết trước hạt nào sẽ phân rã trong phút thứ nhất.", false, "Phân rã của từng hạt là ngẫu nhiên."],
    ["Sau 20 phút, mọi hạt đều đã phân rã.", false, "Mỗi chu kì chỉ giảm một nửa số đang có."],
    ["Theo quy luật, sau 30 phút còn khoảng 1600 hạt chưa phân rã.", false, "Ba chu kì, còn 4800 : 8 = 600 hạt. Số 1600 là do chia cho 3."]] },
  { id: "ds-23b", topic: "B23", level: "Vận dụng", prompt: "Một ống thuốc chụp xạ hình chứa technetium-99m, độ phóng xạ 8,0·10⁸ Bq, chu kì bán rã 6,0 giờ.", statements: [
    ["Mỗi giây có trung bình 8,0·10⁸ hạt nhân phân rã.", true, "Theo định nghĩa becquerel."],
    ["Hằng số phóng xạ của technetium-99m giảm một nửa sau 6,0 giờ.", false, "λ là đặc trưng của đồng vị, không đổi."],
    ["Sau 12 giờ, độ phóng xạ còn khoảng 2,0·10⁸ Bq.", true, "Hai chu kì, còn một phần tư."],
    ["Số hạt nhân technetium-99m trong ống lúc đầu khoảng 2,5·10¹³.", true, "λ = ln2/T ≈ 3,21·10⁻⁵ s⁻¹ nên N = H/λ ≈ 2,49·10¹³ hạt."]] },
  { id: "ds-24a", topic: "B24", level: "Biết", prompt: "Xét nhà máy điện hạt nhân có hai chu trình nước tách rời như trong sách giáo khoa.", statements: [
    ["Cột trắng ở tháp làm mát là khói phóng xạ.", false, "Đó là hơi nước ngưng tụ."],
    ["Phân hạch trong lò sinh ra nhiệt.", true, "Nhiệt được nước của chu trình thứ nhất mang ra."],
    ["Nước chảy qua lõi lò đi thẳng tới tua-bin.", false, "Nước ở chu trình thứ nhất chỉ truyền nhiệt qua thành ống cho chu trình thứ hai."],
    ["Thanh điều khiển hấp thụ neutron.", true, "Nhờ đó giữ phản ứng dây chuyền ổn định."]] },
  { id: "ds-24b", topic: "B24", level: "Hiểu", prompt: "Trái cây được chiếu tia γ từ nguồn ⁶⁰Co để bảo quản.", statements: [
    ["Nguồn ⁶⁰Co phải chạm vào trái cây.", false, "Nguồn nằm trong thiết bị kín, chỉ có tia đi qua."],
    ["Tia γ diệt vi khuẩn, nấm mốc trên trái cây.", true, "Tia γ phá huỷ DNA của chúng."],
    ["Phòng chiếu xạ cần tường che chắn dày.", true, "Tia γ đâm xuyên mạnh."],
    ["Sau khi chiếu, trái cây trở thành nguồn phóng xạ.", false, "Trái cây không nhận thêm chất phóng xạ nào."]] },
  { id: "ds-25a", topic: "B25", level: "Vận dụng", prompt: "Một mẩu gỗ cổ có tỉ lệ ¹⁴C bằng 25% so với gỗ còn sống. Chu kì bán rã của ¹⁴C là 5 730 năm.", statements: [
    ["Khi cây còn sống, tỉ lệ ¹⁴C trong cây giảm dần.", false, "Cây liên tục lấy carbon mới nên tỉ lệ giữ ổn định."],
    ["Có thể dùng cách này để tính tuổi đá núi lửa.", false, "Đá không có nguồn gốc sinh vật."],
    ["Phải trừ phông nền trước khi dùng số đếm của máy.", true, "Phông nền không do mẫu gây ra."],
    ["Mẩu gỗ khoảng 11 460 năm tuổi.", true, "Còn một phần tư là hai chu kì, 2 × 5 730 = 11 460."]] },
  { id: "ds-25b", topic: "B25", level: "Hiểu", prompt: "Đồ thị độ phóng xạ của hai nguồn A và B cùng bắt đầu từ 800 Bq. Sau 60 giây, A còn 200 Bq, B còn 400 Bq.", statements: [
    ["Chu kì bán rã của B là 60 giây.", true, "Còn một nửa là một chu kì."],
    ["Chu kì bán rã của A là 15 giây.", false, "Còn một phần tư là hai chu kì, 60 : 2 = 30 giây."],
    ["Hằng số phóng xạ của B lớn hơn của A.", false, "Chu kì dài hơn thì λ nhỏ hơn."],
    ["Sau 120 giây, A còn khoảng 50 Bq.", true, "Bốn chu kì, còn 800 : 16 = 50 Bq."]] },
  { id: "ds-21c", topic: "B21", level: "Vận dụng", prompt: "Bán kính hạt nhân tính gần đúng bằng R = 1,2·10⁻¹⁵ · A^(1/3) (m). Xét hai hạt nhân ²⁷₁₃Al và ¹²⁵₅₂Te.", statements: [
    ["Hạt nhân ¹²⁵₅₂Te có 73 neutron.", true, "125 – 52 = 73."],
    ["Bán kính hạt nhân ²⁷₁₃Al khoảng 3,6 fm.", true, "Căn bậc ba của 27 là 3, 1,2 × 3 = 3,6."],
    ["Bán kính hạt nhân ¹²⁵₅₂Te gấp khoảng 4,6 lần bán kính hạt nhân ²⁷₁₃Al.", false, "4,6 là tỉ số hai số khối. Tỉ số bán kính là 5/3, khoảng 1,7."],
    ["Khối lượng riêng của hai hạt nhân gần bằng nhau.", true, "Khối lượng và thể tích hạt nhân đều tỉ lệ với A."]] },
  { id: "ds-22c", topic: "B22", level: "Biết", prompt: "Xét liên kết giữa các nucleon trong hạt nhân.", statements: [
    ["Độ hụt khối là khối lượng của các electron bị mất.", false, "Đó là chênh lệch giữa tổng khối lượng nucleon rời và khối lượng hạt nhân."],
    ["Lực hạt nhân là lực hút, chỉ tác dụng khi các nucleon ở rất gần nhau.", true, "Bán kính tác dụng của lực hạt nhân cỡ 10⁻¹⁵ m."],
    ["Năng lượng liên kết riêng là năng lượng liên kết chia cho số proton.", false, "Phải chia cho số nucleon A."],
    ["Tách hạt nhân thành các nucleon rời cần năng lượng ít nhất bằng năng lượng liên kết.", true, "Đó là ý nghĩa của năng lượng liên kết."]] },
  { id: "ds-23c", topic: "B23", level: "Biết", prompt: "Xét ba loại tia α, β, γ.", statements: [
    ["Một tờ giấy chặn được tia γ.", false, "Tờ giấy chỉ chặn được tia α."],
    ["Tia α là dòng hạt nhân helium-4.", true, "Mỗi hạt gồm 2 proton và 2 neutron."],
    ["Tia γ lệch về phía bản âm khi đi giữa hai bản tích điện.", false, "Tia γ không mang điện nên đi thẳng."],
    ["Tia β⁺ là dòng electron.", false, "Tia β⁺ là dòng positron, còn tia β⁻ mới là dòng electron."]] },
  { id: "ds-24c", topic: "B24", level: "Vận dụng", prompt: "Một nhà máy điện hạt nhân có công suất điện 1 200 MW, hiệu suất 32%. Phân hạch hết 1 kg ²³⁵U toả 8,21·10¹³ J.", statements: [
    ["Mỗi giây phân hạch giải phóng 1,2·10⁹ J.", false, "Đó là điện năng. Phân hạch giải phóng 3,75·10⁹ J mỗi giây."],
    ["Công suất nhiệt của lò là 3 750 MW.", true, "1 200 : 0,32 = 3 750."],
    ["Phần lớn năng lượng không thành điện được nước làm mát mang đi.", true, "68% năng lượng phân hạch thành nhiệt thải."],
    ["Mỗi ngày nhà máy phân hạch hết khoảng 3,9 kg ²³⁵U.", true, "3,75·10⁹ × 86 400 : 8,21·10¹³ ≈ 3,9."]] },
  { id: "ds-25c", topic: "B25", level: "Biết", prompt: "Một nhóm đo độ phóng xạ của một nguồn theo thời gian rồi vẽ đồ thị H(t).", statements: [
    ["Đồ thị H(t) là một đường thẳng đi xuống.", false, "H giảm theo tỉ lệ, đồ thị là đường cong."],
    ["Khoảng thời gian để H giảm một nửa là chu kì bán rã.", true, "Đó là định nghĩa chu kì bán rã."],
    ["Các điểm đo có thể lệch khỏi đường cong lí thuyết.", true, "Phân rã là ngẫu nhiên và máy đo có sai số."],
    ["Điểm nào lệch khỏi đường cong thì phải xoá.", false, "Phải giữ mọi số liệu và tìm nguyên nhân."]] },
];
