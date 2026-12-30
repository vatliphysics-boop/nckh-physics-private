# Bộ sinh giáo án và hồ sơ thực nghiệm

> **Giáo án, phụ lục, phiếu in trên web lấy từ bản đã nộp giảng viên hướng dẫn:** `docs/thuc-nghiem/ban-nop/giao-an-va-phu-luc-bai-21-25.docx`. Sửa tệp Word ấy rồi chạy `python3 -I scripts/giao-an/tach-ban-nop.py`. Các tệp `bai-2x.mjs`, `phu-luc.mjs`, `phieu.mjs` là bộ soạn trước đó, giữ lại vì đề cương còn dùng số liệu của chúng.

Mỗi bài có một giáo án (`bai-21.mjs` đến `bai-25.mjs`) và một phụ lục (`phu-luc.mjs`). Đáp án, lời giải, mốc phim, số liệu lấy thẳng từ `src/data/lessons`. Sửa nội dung bài học trên web xong thì xuất lại để Word và PDF luôn khớp với web:

```bash
node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/giao-an/xuat.mjs
```

Ghi thêm tên để xuất một phần, ví dụ `bai-23 phu-luc-23`. Các tên có sẵn: `bai-21` đến `bai-25`, `phu-luc-21` đến `phu-luc-25`, `phuong-an`, `huong-dan-ai`, `don-xin-phep`, `ra-soat`, `phieu`. Riêng `phieu` (PDF trong `public/learning`) cần LibreOffice.

| Tệp | Việc |
|---|---|
| `khung.mjs` | Khổ giấy, phông, bảng, phiếu, chỉ số trên dưới |
| `khuon.mjs` | Khuôn giáo án theo Công văn 5512 và cách trình bày của giảng viên hướng dẫn: một bảng tóm tắt hoạt động, ba pha, bốn bước, rubric theo năng lực ở cuối bài |
| `bai-2x.mjs` | Nội dung từng giáo án, khai báo trong `bai`; bảng tóm tắt, hoạt động, rubric cùng dựng từ đó. `PHT` là phiếu học tập, dùng chung cho giáo án và bản in |
| `phu-luc.mjs` | Phụ lục từng bài: học liệu theo hoạt động, xử lí tình huống phát sinh, đáp án, phiếu và thẻ để in |
| `phieu.mjs` | Phiếu in, thẻ, bài tập tình huống tiếp cận PISA |
| `mau.mjs` | Mười chỉ báo tự học TH1–TH10 và bảng tiêu chí |
| `tu-bai-hoc.mjs` | Đổi dữ liệu bài học thành bảng đáp án, phiếu, thẻ |
| `cong-cu-do.mjs` | Đề đo trước và sau, phiếu hỏi, quan sát, phỏng vấn, đồng thuận |
| `phuong-an.mjs`, `huong-dan-ai.mjs`, `don-xin-phep.mjs`, `ra-soat.mjs` | Các văn bản khác |
| `chup-web.mjs` | Chụp ba hình của mỗi giáo án từ phim và từ web đang chạy vào `hinh/web/`. Chạy lại khi đổi phim hoặc mô phỏng: `node scripts/giao-an/chup-web.mjs http://localhost:3000` |
| `hinh.mjs` | Vẽ đồ thị và dải ảnh phim vào `hinh/` (cần bộ công cụ phim, xem `scripts/phim-hoat-hinh/README.md`) |

`tests/teacher-files.test.ts` kiểm: mỗi tiết đủ 45 phút, số hoạt động trên web trùng với giáo án, mã năng lực ở mục tiêu, hoạt động và rubric trùng nhau, mỗi câu trong phiếu học tập đều có dòng rubric, phụ lục khớp với web.

Bản đầy đủ nằm ở `docs/thuc-nghiem/`. **Đề đo và đáp án không được đưa vào `public/`**: trang giáo viên không có đăng nhập nên học sinh cũng tải được. Kiểm thử trên cũng giữ điều này.
