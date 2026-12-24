/** Yêu cầu cần đạt, chép nguyên văn từ Chương trình giáo dục phổ thông môn Vật lí
 * (ban hành kèm Thông tư 32/2018/TT-BGDĐT), lớp 12, mạch "Vật lí hạt nhân và phóng xạ", trang 27–28. */
export const OUTCOME_SOURCE = "Chương trình môn Vật lí, Thông tư 32/2018/TT-BGDĐT, lớp 12, trang 27–28";
export const TEXTBOOK = "SGK Vật lí 12, bộ Kết nối tri thức với cuộc sống (sách giáo khoa thống nhất toàn quốc)";
export const TEXTBOOK_NOTE = "Số trang ghi theo bản mẫu tháng 01/2024. Thầy cô đối chiếu lại với bản in đang dùng ở trường.";

export const OUTCOMES = {
  YC1: "Rút ra được sự tồn tại và đánh giá được kích thước của hạt nhân từ phân tích kết quả thí nghiệm tán xạ hạt α.",
  YC2: "Biểu diễn được kí hiệu hạt nhân của nguyên tử bằng số nucleon và số proton.",
  YC3: "Mô tả được mô hình đơn giản của nguyên tử gồm proton, neutron và electron.",
  YC4: "Viết được đúng phương trình phân rã hạt nhân đơn giản.",
  YC5: "Thảo luận hệ thức E = mc², nêu được liên hệ giữa khối lượng và năng lượng.",
  YC6: "Nêu được mối liên hệ giữa năng lượng liên kết riêng và độ bền vững của hạt nhân.",
  YC7: "Nêu được sự phân hạch và sự tổng hợp hạt nhân.",
  YC8: "Thảo luận để đánh giá được vai trò của một số ngành công nghiệp hạt nhân trong đời sống.",
  YC9: "Nêu được bản chất tự phát và ngẫu nhiên của sự phân rã phóng xạ.",
  YC10: "Định nghĩa được độ phóng xạ, hằng số phóng xạ và vận dụng được liên hệ H = λN.",
  YC11: "Vận dụng được công thức x = x₀e^(–λt), với x là độ phóng xạ, số hạt chưa phân rã hoặc tốc độ số hạt đếm được.",
  YC12: "Định nghĩa được chu kì bán rã.",
  YC13: "Mô tả được sơ lược một số tính chất của các phóng xạ α, β và γ.",
  YC14: "Nhận biết được dấu hiệu vị trí có phóng xạ thông qua các biển báo.",
  YC15: "Nêu được các nguyên tắc an toàn phóng xạ; tuân thủ quy tắc an toàn phóng xạ.",
} as const;
export type OutcomeId = keyof typeof OUTCOMES;
