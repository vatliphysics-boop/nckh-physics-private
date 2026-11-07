# Hướng dẫn làm việc với dự án NCKH

- Đọc AGENTS.md và hướng dẫn đúng phiên bản trong node_modules/next/dist/docs trước khi sửa Next.js.
- Làm việc trong repository này; không sửa hoặc xóa WEB_WORKING_24-09.
- Giữ repository private. Không force push, không push sang flipped-physics-trial.
- Không commit mật khẩu, .env thực, nhật ký phiên đăng nhập, dữ liệu học sinh, sách hoặc bản quét chưa có quyền phân phối.
- Giữ mã mô phỏng, video B21–B25, tài liệu nghiên cứu và trích dẫn nguồn; không bịa số liệu thực nghiệm.
- Không tự bật INCLUDE_LICENSED_BOOK_BANK. Tệp bị Git bỏ qua vẫn có thể bị đóng gói khi triển khai từ máy cá nhân: kiểm tra cả nội dung public và output tracing.
- Xác minh bằng npm run typecheck, npm test, npm run lint, npm run build. Báo rõ kiểm thử cần dịch vụ bên ngoài chưa chạy.
- Không ghi lại mật khẩu đã gỡ trong báo cáo hoặc commit message.
- Đọc docs/VERCEL_DEPLOYMENT.md và BAO_CAO_CHUAN_BI_GITHUB.md trước khi bàn giao.

## Bàn giao hiện tại ngày 07/11/2026

Mã nguồn đã được chuẩn bị tại máy, chưa có commit dự án hoặc xác minh upload GitHub. Không suy ra trạng thái cloud từ sự hiện diện của tệp này. Ba Word quan trọng vẫn bị ignore do email cá nhân; không khôi phục vào Git khi chưa khử thông tin riêng tư và kiểm tra bản đã xử lý. Kết quả 83 kiểm thử/TypeScript/lint đạt thuộc lượt trước; build và audit chưa đạt/chưa hoàn tất do mạng.

Supabase cần NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; URL website là NEXT_PUBLIC_SITE_URL. Không đặt service-role key vào biến công khai. Trước triển khai, xử lý Google Fonts cần mạng, tích hợp Ollama cloud có bảo vệ truy cập, và cơ chế tải Word đang lưu trong Map. Không thay đổi số liệu nghiên cứu để làm kiểm thử đạt.
