# Cập nhật kiểm tra cuối ngày 07/11/2026

Phần cập nhật này là trạng thái mới nhất; phần báo cáo bên dưới được giữ làm lịch sử kiểm tra.

## 1. GITHUB

**Chưa commit dự án; chưa push; chưa xác minh repository GitHub hoặc URL.** Nhánh main, remote trống, staging trống. Commit duy nhất hiện có là commit khởi tạo `2679866629abf7438833c989ab69435cf00d4b65` với 3 tệp, không phải commit chứa dự án NCKH. Chính sách hiện tại vẫn quy định `.git` chỉ đọc; không lặp lại git add đã bị chặn, không thử vượt sandbox, không thay .git và không thử sửa token. Không có commit `Initial NCKH - Website and Research` được tạo.

## 2. DỮ LIỆU

Kiểm kê lại: **568 tệp dự kiến đưa vào Git, khoảng 39,44 MiB** sau cập nhật tài liệu. Có đủ 5 MP4 B21–B25; không có tệp trên 50 MiB hoặc symlink. **Số tệp mới đã upload và xác minh trong phiên: 0; dung lượng upload đã xác minh: 0.**

Quét lại tập dự kiến với mẫu private key, GitHub/API token, JWT, mật khẩu literal và email cá nhân: không có cảnh báo. Đã kiểm tra văn bản XML và văn bản ghép từ các run của DOCX trong tập dự kiến. Đây là rà soát theo mẫu, không chứng nhận tuyệt đối toàn bộ dữ liệu cá nhân hoặc bản quyền trong ảnh/PDF.

Ba Word vẫn nằm nguyên tại máy, tiếp tục bị ignore, mỗi tệp phát hiện một email cá nhân, cấu trúc ZIP không báo lỗi:

- BAI_BAO_KHOA_HOC_CAP_NHAT_HOC_LIEU.docx
- docs/templates/BAO_KHOA_HOC_DANG_KHOI.docx
- ĐÃ SỬA - NCKH.docx

Chưa tạo bản xử lý: công cụ khởi tạo môi trường tài liệu trả lỗi, nên không thể hoàn tất quy trình sửa và kiểm tra bố cục an toàn trong lượt này. Không thay đổi nội dung hoặc số liệu nghiên cứu. Ba tệp này chưa được upload, không force-add chúng.

## 3. GEMINI

README, GEMINI.md, .env.example và hướng dẫn Vercel đã được rà soát, cập nhật bàn giao. Gemini làm việc trực tiếp với thư mục local có thể đọc mã nguồn nếu được cấp quyền; Gemini qua GitHub **chưa sẵn sàng**, vì chưa publish/kết nối repository. Tài liệu Word bị ignore chưa nằm trong nội dung sẽ đọc qua GitHub.

## 4. VERCEL

**Chưa deploy, chưa xác nhận website hoạt động.** Giữ kết quả lần trước: TypeScript/lint đạt, 78 test ứng dụng + 5 test storyboard đạt; không chạy lại build hay cài dependencies để tránh tạo cache lớn. Build Webpack trước đó lỗi DNS Google Fonts; npm audit trước đó lỗi DNS registry; Turbopack chưa hoàn tất.

Biến bắt buộc cho Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; cấu hình `NEXT_PUBLIC_SITE_URL` bằng URL website. Không dùng service-role key làm biến công khai. `INCLUDE_LICENSED_BOOK_BANK=0`.

Ollama đang mặc định localhost và chưa gửi xác thực tới dịch vụ AI cloud; cần tích hợp endpoint được bảo vệ hoặc không sử dụng tính năng AI local trên cloud. Tải Word dùng Map chưa bền vững trên serverless; liên kết PDF SGK bị loại còn cần xử lý; Supabase Auth/RLS/Storage và migration cần nghiệm thu. Chưa sửa những chức năng này trong phạm vi chuẩn bị upload.

## 5. DUNG LƯỢNG

Không sao chép lại dự án, không tải dependencies, không chạy build mới hoặc tạo cache lớn. Chưa xóa bất kỳ dữ liệu NCKH nào hoặc WEB_WORKING_24-09. Giữ riêng ba Word gốc, sao_luu_nckh, sách/nguồn trích xuất trong Sachgiaokhoavl12vlhn và data/book-bank/output, video ngoài, dữ liệu minh chứng cần thiết, .env/khóa và bản sao Supabase/Storage. Lưu dữ liệu nhạy cảm ở nơi riêng tư, không đưa lên GitHub chỉ để sao lưu nhanh. Cache/node_modules có thể tái tạo nhưng chưa kiểm chứng cài sạch. **Chưa xóa dự án cũ.**

## 6. THAO TÁC TỐI THIỂU CỦA NGƯỜI DÙNG

1. GitHub Desktop → File → Add Local Repository → chọn `/Users/vodoandangkhoi/GitHub-Local/nckh-physics-private`.
2. Ở main, chọn các Changes hợp lệ, nhập Summary `Initial NCKH - Website and Research` → Commit to main.
3. Publish repository → tên `nckh-physics-private` → bật Keep this code private → Publish repository.
4. View on GitHub: kiểm tra nhãn Private, commit vừa tạo và đủ 5 video trong public/videos/nuclear-lessons. Đây mới là bước xác minh upload thực tế; báo cáo này chưa xác nhận thay bạn.

---

# Báo cáo chuẩn bị repository NCKH

Ngày 07/11/2026. Workspace: `/Users/vodoandangkhoi/GitHub-Local/nckh-physics-private`.

## Kết luận

Đã chuẩn bị phần lớn repository, nhưng CHƯA hoàn tất commit/publish và CHƯA xác nhận triển khai website thành công. Không được xem repository hiện tại là bản sao lưu đầy đủ. Chưa nên xóa dự án gốc.

## Quyền và tình trạng Git

- Tạo rồi xóa thành công tệp thử vô hại trong workspace.
- Nhánh hiện tại: main. Commit duy nhất vẫn là `2679866 Initial commit`, chứa 3 tệp khởi tạo.
- Số tệp được commit mới trong phiên này: **0**. Không có thay đổi được stage.
- `git add` bị chặn: `Unable to create .../.git/index.lock: Operation not permitted`.
- Đây là giới hạn ghi thư mục `.git` của môi trường tác vụ; quyền sửa tệp thường không đồng nghĩa quyền ghi Git metadata. Không thử vượt giới hạn bằng đường dẫn khác hoặc thay `.git`.
- Remote hiện trống. Không push, không force push, không liên kết sang flipped-physics-trial. GitHub CLI không xác nhận đăng nhập; không sửa token.
- Không đọc/ghi hoặc xóa dự án gốc WEB_WORKING_24-09. Chưa đối chiếu hash toàn bộ dự án gốc với bản sao nên không khẳng định bản sao đầy đủ.

## Đã thực hiện

1. Kiểm kê repository, giữ .git hiện tại và không sao chép thêm toàn bộ dự án.
2. Bổ sung .gitignore: thư viện, cache, tmp, output OCR, dữ liệu sách, sách quét, nhật ký trình duyệt, bản sao nội bộ, env/khóa và video ngoài chưa rõ quyền phân phối. Tệp bị loại vẫn nằm trên ổ đĩa.
3. Gỡ mật khẩu fallback viết trực tiếp trong 7 script thuộc scripts/verify. Script yêu cầu B23_TEST_PASSWORD hoặc QA_PASSWORD trước khi thực hiện. Tài khoản mẫu example.com được giữ làm fixture.
4. Giữ website Next.js, mã mô phỏng, video b21–b25.mp4, ảnh bìa/phụ đề, nguồn dựng video, kiểm thử, SQL, đề cương, tài liệu nghiên cứu còn đủ điều kiện và danh mục tham khảo RIS.
5. Cập nhật README, tạo GEMINI.md, .env.example, .vercelignore và docs/VERCEL_DEPLOYMENT.md. Giữ ghi chép README cũ dưới nhãn lịch sử.
6. Thêm npm run typecheck và npm test.
7. Chặn mặc định việc đóng gói ngân hàng sách trong next.config.ts. Chỉ bật khi INCLUDE_LICENSED_BOOK_BANK=1 và đã có quyền phân phối. Trước thay đổi, build đã tạo vùng staging sách khoảng 544 MB trong data/book-bank/.next-runtime; thư mục này bị Git bỏ qua.

## Kiểm tra

| Hạng mục | Kết quả |
|---|---|
| TypeScript | Đạt, tsc --noEmit không báo lỗi, đã chạy lại sau chỉnh cấu hình |
| Kiểm thử ứng dụng | 78/78 đạt |
| Kiểm thử storyboard/video | 5/5 đạt |
| ESLint | Đạt trong phạm vi cấu hình hiện tại; scripts bị cấu hình lint loại trừ |
| git diff --check | Không báo lỗi |
| Quét mẫu secret trong tệp văn bản dự kiến đưa vào Git | Không thấy token/khóa thật theo các mẫu đã kiểm tra sau khi gỡ mật khẩu; một cảnh báo token trong URL tải Word là mã sinh ngẫu nhiên lúc chạy |
| Nội dung Word | Phát hiện email cá nhân trong 3 tệp, đã tạm loại khỏi Git |
| Kích thước tệp dự kiến | Không có tệp trên 50 MiB |
| npm audit | Không hoàn tất: ENOTFOUND registry.npmjs.org; chưa biết trạng thái lỗ hổng phụ thuộc |
| Build Turbopack | Không hoàn tất ở bước optimized production build; đã chủ động dừng, không được tính là đạt |
| Build Webpack đối chứng | Thất bại vì ENOTFOUND fonts.googleapis.com khi tải Be Vietnam Pro và JetBrains Mono trong src/app/layout.tsx |
| Kiểm thử đăng nhập/RLS/Storage trên dịch vụ thật | Chưa thực hiện; thiếu cấu hình/tài khoản hợp lệ trong workspace |
| Triển khai Vercel | Chưa thực hiện, chưa xác nhận hoạt động thực tế |

Quét theo mẫu không phải chứng nhận không còn mọi dữ liệu cá nhân/bản quyền. Không kiểm toán đầy đủ nội dung mọi ảnh/PDF hoặc mọi đường đi bảo mật. Chưa kiểm tra khả năng npm ci tải và tái tạo phụ thuộc trên máy sạch vì mạng registry không truy cập được. Tài liệu nguồn có tên tác giả được giữ; chưa coi đó là dữ liệu học sinh.

## Tài liệu Word chưa đưa vào Git

Các tệp sau vẫn giữ nguyên trên ổ đĩa nhưng đang bị .gitignore loại vì có email cá nhân:

- BAI_BAO_KHOA_HOC_CAP_NHAT_HOC_LIEU.docx
- docs/templates/BAO_KHOA_HOC_DANG_KHOI.docx
- ĐÃ SỬA - NCKH.docx

Chưa tạo bản khử thông tin cá nhân. Cần tạo/kiểm tra bản Word đã khử thông tin liên hệ rồi gỡ đúng các dòng ignore trước khi đưa các tài liệu này vào Git. Không dùng force-add bản hiện tại. Vì vậy mục tiêu lưu đầy đủ bài báo Word trên GitHub chưa hoàn tất.

## Dữ liệu chưa sao lưu lên GitHub

Hiện toàn bộ phần mới đều chưa lên GitHub vì chưa commit/publish. Sau khi publish phần hợp lệ, những nhóm sau vẫn cần sao lưu riêng:

- Ba Word nêu trên; bản sao sao_luu_nckh.
- Sachgiaokhoavl12vlhn, data/book-bank, output: sách, OCR, ngân hàng trích xuất và sản phẩm trung gian.
- tmp, docs/codex-team, docs/previews, scripts/codex-team và ảnh/snapshot chạy thử; có thể chứa thông tin phiên/tài khoản.
- video-mophong, hai video ngoài ở public/videos và PDF SGK: chưa có căn cứ phân phối lại.
- .env thực, khóa, dữ liệu Supabase/Storage, tài khoản và cấu hình dịch vụ: không thuộc bản sao mã nguồn.
- node_modules/cache có thể tái tạo, nhưng chưa xác nhận cài sạch do giới hạn mạng.

## Khả năng triển khai

Website có cấu trúc Next.js phù hợp cho hướng triển khai server, nhưng chưa đủ bằng chứng để gọi là sẵn sàng vận hành. Cần chạy lại build với mạng hoạt động, kiểm tra audit, cài sạch, thiết lập Supabase và nghiệm thu Preview.

Các hạn chế cụ thể: AI local không truy cập được từ Vercel; tải Word đang dùng Map trong bộ nhớ nên không bền vững giữa các serverless instance; ngân hàng sách không được phân phối; còn liên kết tới PDF SGK bị loại. Migration có tiền tố trùng 20260920_006 và catchup 020 cần rà soát trước khi áp dụng. Không tự động chạy migration lên cơ sở dữ liệu thật trong phiên này.

## Cách tiếp tục

Cách không cần cấp quyền cho tác vụ: mở GitHub Desktop, File → Add Local Repository, chọn đúng workspace; rà soát Changes, commit lên main, rồi Publish repository với tên nckh-physics-private và bật Keep this code private. Chỉ publish phần hợp lệ; 3 Word đang tạm loại vẫn chưa được sao lưu.

Nếu muốn trợ lý commit: cần mở lại tác vụ với chính sách cho phép ghi `.git` của workspace. Cấu hình hiện tại đánh dấu `.git` chỉ đọc; cấp Full Disk Access hoặc chmod không tự sửa được chính sách sandbox này. Không xóa/khởi tạo lại .git. Có thể dùng GitHub Desktop để commit mà không thay chính sách.

Sau khi có mạng, chạy npm ci, npm run typecheck, npm test, npm run lint, npm run build và npm audit; xử lý phát hiện thực tế rồi nghiệm thu Vercel Preview theo tài liệu đi kèm. Mật khẩu từng có trong bản gốc cần đổi nếu tài khoản còn sử dụng.

## Có thể xóa dự án gốc không?

**Chưa.** Chưa commit/publish, chưa đối chiếu đầy đủ, còn tài liệu và dữ liệu bị loại, chưa kiểm tra khôi phục. Chỉ cân nhắc sau khi đã sao lưu riêng phần không được đưa lên GitHub, kiểm tra hash tệp quan trọng và thử dựng/chạy từ một bản checkout sạch. Phiên này không xóa dữ liệu gốc hoặc thư viện để giải phóng dung lượng.

## Dung lượng kiểm kê

- Tập tệp Git đang theo dõi hoặc chưa bị ignore: 568 tệp, khoảng 39.43 MiB (bao gồm báo cáo; dung lượng có thể chênh nhẹ do bổ sung đoạn này).
- Workspace đo bằng du -sh sau kiểm tra: khoảng 7,6 GB; .git khoảng 120 KB.
- Trước kiểm tra workspace khoảng 7,3 GB; cache/build staging phát sinh khi kiểm tra. Không có bản sao toàn dự án mới.
- Video B21–B25 đều có mặt; tệp lớn nhất trong tập dự kiến khoảng 4,57 MiB.
