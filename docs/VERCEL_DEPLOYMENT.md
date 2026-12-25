# Triển khai Vercel và xuất bản GitHub private

> Bản web từ tháng 12/2026 không cần Supabase, không cần biến môi trường. Làm theo mục “Đưa web lên mạng bằng Vercel” trong README. Phần dưới là ghi chép cho cổng đăng nhập cũ.

## Trạng thái

Chưa triển khai thật. Build local không đồng nghĩa Supabase, đăng nhập, Storage và các thao tác giáo viên hoạt động trên Vercel. Xem kết quả thực tế trong BAO_CAO_CHUAN_BI_GITHUB.md.

## GitHub Desktop

1. Add Local Repository, chọn thư mục nckh-physics-private; kiểm tra nhánh main.
2. Nếu chưa có commit chuẩn bị, kiểm tra Changes không có sách, .env thật, node_modules, tmp hoặc dữ liệu học sinh; commit các thay đổi hợp lệ với thông điệp `Initial NCKH - Website and Research`.
3. Publish repository với tên nckh-physics-private, bật Keep this code private. Không chọn flipped-physics-trial.
4. Xem trên GitHub và xác nhận đủ video b21.mp4 đến b25.mp4, mã nguồn, Word và danh mục tham khảo.

## Vercel

1. Import repository private vừa xuất bản. Root Directory là gốc repository; Framework Preset: Next.js. Install: npm ci; Build: npm run build; để Output Directory theo mặc định Next.js. Dùng Node.js 24 nếu được tài khoản hỗ trợ.
2. Thêm NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY và NEXT_PUBLIC_SITE_URL vào môi trường phù hợp trước khi build. NEXT_PUBLIC_SITE_URL là URL HTTPS thật của website. Không đưa service role key vào biến NEXT_PUBLIC_.
3. Chuẩn bị Supabase riêng. Rà soát các migration theo lịch sử trước khi áp dụng; có hai migration mang tiền tố 20260920_006 và bản catchup 020, không chạy mù toàn bộ trên cơ sở dữ liệu đang có dữ liệu. Sao lưu trước khi thay schema. Thiết lập URL chuyển hướng Auth, RLS và Storage theo migration, kiểm tra bằng tài khoản giáo viên/học sinh thử nghiệm.
4. Giữ INCLUDE_LICENSED_BOOK_BANK=0. Bộ dữ liệu sách không thuộc repository và không được tự tải lên. BOOK_BANK_DIR không thể trỏ đến thư mục trên laptop từ Vercel.
5. Deploy Preview trước. Kiểm tra trang công khai, 5 video và phụ đề, mô phỏng, đăng nhập/đăng xuất, vai trò, lớp học, lưu tiến độ, upload và xuất Word. Chỉ đưa vào sử dụng sau khi các thao tác cần thiết đạt.
6. Khi đổi biến môi trường, redeploy. Không coi một lần build đạt là kiểm thử vận hành đầy đủ.

## Giới hạn cần xử lý

- Build Webpack trước đó thất bại khi `next/font/google` tải Be Vietnam Pro và JetBrains Mono: `ENOTFOUND fonts.googleapis.com`. Đây là lỗi truy cập mạng tại máy kiểm tra, chưa chứng minh có lỗi tương tự trên Vercel. Cần build lại nơi có mạng hoặc chủ động chuyển sang font local có giấy phép; chưa thay font trong phiên chuẩn bị này.
- Ollama hiện gọi API `/api/tags` và `/api/chat`, không gửi header xác thực dịch vụ AI. Chỉ đổi URL chưa đủ để tích hợp một dịch vụ cloud có xác thực; cần triển khai tích hợp phù hợp, không mở Ollama công khai không bảo vệ.

- AI local mặc định trỏ 127.0.0.1:11434: không truy cập được từ Vercel. Cần dịch vụ AI có địa chỉ mà server truy cập được và bảo vệ truy cập, hoặc giữ tính năng ở máy cá nhân.
- /api/word-download đang dùng Map trong bộ nhớ: POST và GET có thể đến hai instance khác nhau hoặc instance bị khởi động lại. Cần chuyển sang storage bền vững/tải trực tiếp trước khi dựa vào chức năng này trên serverless.
- Ngân hàng sách, hình trích sách và bản PDF SGK bị loại. Một liên kết có sẵn tới /learning/SGK-chuong-IV.pdf sẽ không có tệp trên bản triển khai sạch; cần thay bằng nguồn được cấp phép hoặc bỏ liên kết trước nghiệm thu đầy đủ.
- Build local có thể thấy các tệp Git bỏ qua; dùng bản checkout sạch để nghiệm thu triển khai. .vercelignore bổ sung bảo vệ khi triển khai từ CLI, không thay thế kiểm tra bản quyền.
- Kiểm thử trình duyệt có đăng nhập cần B23_TEST_PASSWORD hoặc QA_PASSWORD và công cụ trình duyệt riêng; không chạy trên dữ liệu thật tùy tiện.
- Mật khẩu từng viết trực tiếp trong script đã được gỡ, nhưng bản gốc/các bản sao vẫn có thể chứa chúng. Nếu tài khoản còn hoạt động, đổi mật khẩu đó.

## Tài liệu chính thức

- https://vercel.com/docs/environment-variables/managing-environment-variables
- https://nextjs.org/docs/app/guides/environment-variables
- Hướng dẫn đúng phiên bản cài đặt: node_modules/next/dist/docs/01-app/02-guides/deploying-to-platforms.md
