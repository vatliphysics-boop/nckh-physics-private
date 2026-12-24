/** Câu đúng/sai do nhóm soạn, theo dạng thức phần II của đề thi tốt nghiệp: một tình huống, bốn ý. */
type Item = { id: string; topic: "B21" | "B22" | "B23" | "B24" | "B25"; level: string; prompt: string; statements: [string, boolean, string][] };
export const TRUE_FALSE: Item[] = [
  { id: "ds-21a", topic: "B21", level: "Hiểu", prompt: "Bắn chùm hạt α vào lá vàng rất mỏng trong buồng chân không.", statements: [
    ["Phần lớn hạt α đi gần như thẳng qua lá vàng.", true, "Phần lớn thể tích nguyên tử là khoảng trống."],
    ["Hạt α lệch do lực hấp dẫn của hạt nhân vàng.", false, "Đó là lực đẩy tĩnh điện giữa hai điện tích dương."],
    ["Có hạt α bật ngược chứng tỏ điện tích dương tập trung trong vùng rất nhỏ.", true, "Điện tích trải đều không tạo được lực đẩy đủ mạnh."],
    ["Electron là nguyên nhân chính làm hạt α bật ngược.", false, "Electron nhẹ hơn hạt α hàng nghìn lần."]] },
  { id: "ds-21b", topic: "B21", level: "Biết", prompt: "Xét hai hạt nhân ¹²₆C và ¹⁴₆C.", statements: [
    ["Hai hạt nhân có cùng số proton.", true, "Cùng Z = 6."],
    ["¹⁴₆C có 14 neutron.", false, "N = 14 – 6 = 8."],
    ["Chúng là hai đồng vị của cùng một nguyên tố.", true, "Cùng Z, khác N."],
    ["Điện tích hạt nhân của ¹⁴₆C lớn hơn của ¹²₆C.", false, "Điện tích phụ thuộc Z nên bằng nhau."]] },
  { id: "ds-22a", topic: "B22", level: "Vận dụng", prompt: "Hạt nhân ⁴₂He có khối lượng 4,00151 u. Cho m_p = 1,00728 u; m_n = 1,00866 u; 1 u·c² = 931,5 MeV.", statements: [
    ["Tổng khối lượng các nucleon rời là 4,03188 u.", true, "2 × 1,00728 + 2 × 1,00866 = 4,03188."],
    ["Khi tạo thành hạt nhân, số nucleon giảm đi.", false, "Số nucleon vẫn là 4, chỉ khối lượng nghỉ của hệ giảm."],
    ["Năng lượng liên kết của hạt nhân khoảng 28,3 MeV.", true, "0,03037 × 931,5 ≈ 28,3."],
    ["Năng lượng liên kết riêng khoảng 14,1 MeV/nucleon.", false, "Chia cho 4 nucleon, được khoảng 7,07."]] },
  { id: "ds-22b", topic: "B22", level: "Hiểu", prompt: "So sánh phân hạch uranium-235 và tổng hợp deuterium với tritium.", statements: [
    ["Cả hai phản ứng đều toả năng lượng.", true, "Sản phẩm có năng lượng liên kết riêng lớn hơn."],
    ["Cả hai đều cần nhiệt độ hàng chục triệu độ.", false, "Chỉ tổng hợp hạt nhân cần nhiệt độ rất cao."],
    ["Trong cả hai phản ứng, tổng số nucleon được bảo toàn.", true, "Đó là định luật bảo toàn số nucleon."],
    ["Trong cả hai phản ứng, tổng khối lượng nghỉ được bảo toàn.", false, "Khối lượng nghỉ giảm ứng với năng lượng toả ra."]] },
  { id: "ds-23a", topic: "B23", level: "Hiểu", prompt: "Một mẫu có 1600 hạt nhân phóng xạ cùng loại, chu kì bán rã 10 phút.", statements: [
    ["Theo quy luật, sau 20 phút còn khoảng 400 hạt chưa phân rã.", true, "Hai chu kì, còn một phần tư."],
    ["Sau 20 phút, mọi hạt đều đã phân rã.", false, "Mỗi chu kì chỉ giảm một nửa số đang có."],
    ["Ta biết trước hạt nào sẽ phân rã trong phút thứ nhất.", false, "Phân rã của từng hạt là ngẫu nhiên."],
    ["Đun nóng mẫu không làm chu kì bán rã thay đổi.", true, "Phân rã là quá trình tự phát trong hạt nhân."]] },
  { id: "ds-23b", topic: "B23", level: "Vận dụng", prompt: "Một liều ¹³¹I có độ phóng xạ 3,7·10⁹ Bq, chu kì bán rã 8,0 ngày.", statements: [
    ["Mỗi giây có trung bình 3,7·10⁹ hạt nhân phân rã.", true, "Theo định nghĩa becquerel."],
    ["Sau 16 ngày, độ phóng xạ còn khoảng 9,25·10⁸ Bq.", true, "Còn một phần tư."],
    ["Hằng số phóng xạ của ¹³¹I giảm một nửa sau 8,0 ngày.", false, "λ là đặc trưng của đồng vị, không đổi."],
    ["Số hạt ¹³¹I trong liều bằng 3,7·10⁹.", false, "N = H/λ ≈ 3,69·10¹⁵ hạt."]] },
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
];
