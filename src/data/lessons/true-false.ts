/** Câu đúng/sai do nhóm soạn, theo dạng thức phần II của đề thi tốt nghiệp: một tình huống, bốn ý.
 * Số liệu cố ý khác bài tập trong năm bài và khác đề đo VL-A/B của phần thực nghiệm. */
type Item = { id: string; topic: "B21" | "B22" | "B23" | "B24" | "B25"; level: string; prompt: string; statements: [string, boolean, string][] };
export const TRUE_FALSE: Item[] = [
  { id: "ds-21a", topic: "B21", level: "Hiểu", prompt: "Bắn chùm hạt α vào lá vàng rất mỏng trong buồng chân không.", statements: [
    ["Phần lớn hạt α đi gần như thẳng qua lá vàng.", true, "Phần lớn thể tích nguyên tử là khoảng trống."],
    ["Hạt α lệch do lực hấp dẫn của hạt nhân vàng.", false, "Đó là lực đẩy tĩnh điện giữa hai điện tích dương."],
    ["Có hạt α bật ngược chứng tỏ điện tích dương tập trung trong vùng rất nhỏ.", true, "Điện tích trải đều không tạo được lực đẩy đủ mạnh."],
    ["Electron là nguyên nhân chính làm hạt α bật ngược.", false, "Electron nhẹ hơn hạt α hàng nghìn lần."]] },
  { id: "ds-21b", topic: "B21", level: "Biết", prompt: "Xét hai hạt nhân ³⁹₁₉K và ⁴⁰₁₉K.", statements: [
    ["Hai hạt nhân có cùng số proton.", true, "Cùng Z = 19."],
    ["⁴⁰₁₉K có 40 neutron.", false, "N = 40 – 19 = 21."],
    ["Chúng là hai đồng vị của cùng một nguyên tố.", true, "Cùng Z, khác N."],
    ["Điện tích hạt nhân của ⁴⁰₁₉K lớn hơn của ³⁹₁₉K.", false, "Điện tích phụ thuộc Z nên bằng nhau."]] },
  { id: "ds-22a", topic: "B22", level: "Vận dụng", prompt: "Hạt nhân ⁹₄Be có khối lượng 9,00999 u. Cho m_p = 1,00728 u; m_n = 1,00866 u; 1 u·c² = 931,5 MeV.", statements: [
    ["Tổng khối lượng các nucleon rời là 9,07242 u.", true, "4 × 1,00728 + 5 × 1,00866 = 9,07242."],
    ["Khi tạo thành hạt nhân, số nucleon giảm đi.", false, "Số nucleon vẫn là 9, chỉ khối lượng nghỉ của hệ giảm."],
    ["Năng lượng liên kết của hạt nhân khoảng 58,2 MeV.", true, "0,06243 × 931,5 ≈ 58,2."],
    ["Năng lượng liên kết riêng khoảng 14,5 MeV/nucleon.", false, "Phải chia cho 9 nucleon, được khoảng 6,46. Số 14,5 là do chia cho 4 proton."]] },
  { id: "ds-22b", topic: "B22", level: "Hiểu", prompt: "So sánh phân hạch uranium-235 và tổng hợp deuterium với tritium.", statements: [
    ["Cả hai phản ứng đều toả năng lượng.", true, "Sản phẩm có năng lượng liên kết riêng lớn hơn."],
    ["Cả hai đều cần nhiệt độ hàng chục triệu độ.", false, "Chỉ tổng hợp hạt nhân cần nhiệt độ rất cao."],
    ["Trong cả hai phản ứng, tổng số nucleon được bảo toàn.", true, "Đó là định luật bảo toàn số nucleon."],
    ["Trong cả hai phản ứng, tổng khối lượng nghỉ được bảo toàn.", false, "Khối lượng nghỉ giảm ứng với năng lượng toả ra."]] },
  { id: "ds-23a", topic: "B23", level: "Hiểu", prompt: "Một mẫu có 4800 hạt nhân phóng xạ cùng loại, chu kì bán rã 10 phút.", statements: [
    ["Theo quy luật, sau 20 phút còn khoảng 1200 hạt chưa phân rã.", true, "Hai chu kì, còn một phần tư."],
    ["Sau 20 phút, mọi hạt đều đã phân rã.", false, "Mỗi chu kì chỉ giảm một nửa số đang có."],
    ["Ta biết trước hạt nào sẽ phân rã trong phút thứ nhất.", false, "Phân rã của từng hạt là ngẫu nhiên."],
    ["Đun nóng mẫu không làm chu kì bán rã thay đổi.", true, "Phân rã là quá trình tự phát trong hạt nhân."]] },
  { id: "ds-23b", topic: "B23", level: "Vận dụng", prompt: "Một ống thuốc chụp xạ hình chứa technetium-99m, độ phóng xạ 8,0·10⁸ Bq, chu kì bán rã 6,0 giờ.", statements: [
    ["Mỗi giây có trung bình 8,0·10⁸ hạt nhân phân rã.", true, "Theo định nghĩa becquerel."],
    ["Sau 12 giờ, độ phóng xạ còn khoảng 2,0·10⁸ Bq.", true, "Hai chu kì, còn một phần tư."],
    ["Hằng số phóng xạ của technetium-99m giảm một nửa sau 6,0 giờ.", false, "λ là đặc trưng của đồng vị, không đổi."],
    ["Số hạt nhân technetium-99m trong ống bằng 8,0·10⁸.", false, "λ = ln2/T ≈ 3,21·10⁻⁵ s⁻¹ nên N = H/λ ≈ 2,49·10¹³ hạt."]] },
  { id: "ds-24a", topic: "B24", level: "Biết", prompt: "Xét nhà máy điện hạt nhân dùng lò nước áp lực.", statements: [
    ["Phân hạch trong lò sinh ra nhiệt.", true, "Nhiệt được nước vòng sơ cấp mang ra."],
    ["Nước vòng sơ cấp trộn với hơi quay tua-bin.", false, "Hai vòng chỉ trao đổi nhiệt qua thành ống."],
    ["Thanh điều khiển hấp thụ neutron.", true, "Nhờ đó giữ phản ứng dây chuyền ổn định."],
    ["Cột trắng ở tháp làm mát là khói phóng xạ.", false, "Đó là hơi nước ngưng tụ."]] },
  { id: "ds-24b", topic: "B24", level: "Hiểu", prompt: "Trái cây được chiếu tia γ từ nguồn ⁶⁰Co để bảo quản.", statements: [
    ["Tia γ diệt vi khuẩn, nấm mốc trên trái cây.", true, "Tia γ phá huỷ DNA của chúng."],
    ["Sau khi chiếu, trái cây trở thành nguồn phóng xạ.", false, "Trái cây không nhận thêm chất phóng xạ nào."],
    ["Nguồn ⁶⁰Co phải chạm vào trái cây.", false, "Nguồn nằm trong thiết bị kín, chỉ có tia đi qua."],
    ["Phòng chiếu xạ cần tường che chắn dày.", true, "Tia γ đâm xuyên mạnh."]] },
  { id: "ds-25a", topic: "B25", level: "Vận dụng", prompt: "Một mẩu gỗ cổ có tỉ lệ ¹⁴C bằng 50% so với gỗ còn sống. Chu kì bán rã của ¹⁴C là 5 730 năm.", statements: [
    ["Mẩu gỗ khoảng 5 730 năm tuổi.", true, "Còn một nửa là đúng một chu kì."],
    ["Khi cây còn sống, lượng ¹⁴C trong cây giảm dần.", false, "Cây liên tục lấy carbon mới nên tỉ lệ giữ ổn định."],
    ["Có thể dùng cách này cho đá núi lửa.", false, "Đá không có nguồn gốc sinh vật."],
    ["Phải trừ phông nền trước khi dùng số đếm của máy.", true, "Phông nền không do mẫu gây ra."]] },
  { id: "ds-25b", topic: "B25", level: "Hiểu", prompt: "Đồ thị độ phóng xạ của hai nguồn A và B cùng bắt đầu từ 800 Bq. Sau 60 giây, A còn 200 Bq, B còn 400 Bq.", statements: [
    ["Chu kì bán rã của A là 30 giây.", true, "Còn một phần tư là hai chu kì."],
    ["Chu kì bán rã của B là 60 giây.", true, "Còn một nửa là một chu kì."],
    ["Hằng số phóng xạ của B lớn hơn của A.", false, "Chu kì dài hơn thì λ nhỏ hơn."],
    ["Sau 120 giây, A còn 0 Bq.", false, "Bốn chu kì, còn 800/16 = 50 Bq."]] },
  { id: "ds-21c", topic: "B21", level: "Vận dụng", prompt: "Bán kính hạt nhân tính gần đúng bằng R = 1,2·10⁻¹⁵ · A^(1/3) (m). Xét hai hạt nhân ²⁷₁₃Al và ¹²⁵₅₂Te.", statements: [
    ["Bán kính hạt nhân ²⁷₁₃Al khoảng 3,6 fm.", true, "Căn bậc ba của 27 là 3, 1,2 × 3 = 3,6."],
    ["Bán kính hạt nhân ¹²⁵₅₂Te gấp khoảng 4,6 lần bán kính hạt nhân ²⁷₁₃Al.", false, "4,6 là tỉ số hai số khối. Tỉ số bán kính là 5/3, khoảng 1,7."],
    ["Hạt nhân ¹²⁵₅₂Te có 73 neutron.", true, "125 – 52 = 73."],
    ["Khối lượng riêng của hai hạt nhân gần bằng nhau.", true, "Khối lượng và thể tích hạt nhân đều tỉ lệ với A."]] },
  { id: "ds-22c", topic: "B22", level: "Biết", prompt: "Xét liên kết giữa các nucleon trong hạt nhân.", statements: [
    ["Lực hạt nhân giữ các nucleon lại với nhau.", true, "Lực này mạnh hơn lực đẩy tĩnh điện giữa các proton khi chúng ở rất gần nhau."],
    ["Độ hụt khối là khối lượng của các electron bị mất.", false, "Đó là chênh lệch giữa tổng khối lượng nucleon rời và khối lượng hạt nhân."],
    ["Tách hạt nhân thành các nucleon rời cần năng lượng ít nhất bằng năng lượng liên kết.", true, "Đó là ý nghĩa của năng lượng liên kết."],
    ["Năng lượng liên kết riêng là năng lượng liên kết chia cho số proton.", false, "Phải chia cho số nucleon A."]] },
  { id: "ds-23c", topic: "B23", level: "Biết", prompt: "Xét ba loại tia α, β, γ.", statements: [
    ["Tia α là dòng hạt nhân helium-4.", true, "Mỗi hạt gồm 2 proton và 2 neutron."],
    ["Tia γ lệch về phía bản âm khi đi giữa hai bản tích điện.", false, "Tia γ không mang điện nên đi thẳng."],
    ["Tia β⁻ là dòng electron.", true, "Còn tia β⁺ là dòng positron."],
    ["Một tờ giấy chặn được tia γ.", false, "Tờ giấy chỉ chặn được tia α."]] },
  { id: "ds-24c", topic: "B24", level: "Vận dụng", prompt: "Một nhà máy điện hạt nhân có công suất điện 1 200 MW, hiệu suất 32%. Phân hạch hết 1 kg ²³⁵U toả 8,21·10¹³ J.", statements: [
    ["Công suất nhiệt của lò là 3 750 MW.", true, "1 200 : 0,32 = 3 750."],
    ["Mỗi giây phân hạch giải phóng 1,2·10⁹ J.", false, "Đó là điện năng. Phân hạch giải phóng 3,75·10⁹ J mỗi giây."],
    ["Mỗi ngày nhà máy phân hạch hết khoảng 3,9 kg ²³⁵U.", true, "3,75·10⁹ × 86 400 : 8,21·10¹³ ≈ 3,9."],
    ["Phần lớn năng lượng không thành điện được nước làm mát mang đi.", true, "68% năng lượng phân hạch thành nhiệt thải."]] },
  { id: "ds-25c", topic: "B25", level: "Biết", prompt: "Một nhóm đo độ phóng xạ của một nguồn theo thời gian rồi vẽ đồ thị H(t).", statements: [
    ["Các điểm đo có thể lệch khỏi đường cong lí thuyết.", true, "Phân rã là ngẫu nhiên và máy đo có sai số."],
    ["Điểm nào lệch khỏi đường cong thì phải xoá.", false, "Phải giữ mọi số liệu và tìm nguyên nhân."],
    ["Khoảng thời gian để H giảm một nửa là chu kì bán rã.", true, "Đó là định nghĩa chu kì bán rã."],
    ["Đồ thị H(t) là một đường thẳng đi xuống.", false, "H giảm theo tỉ lệ, đồ thị là đường cong."]] },
];
