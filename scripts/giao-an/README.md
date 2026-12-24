# Bộ sinh giáo án và hồ sơ thực nghiệm

Giáo án, phiếu học tập và đáp án lấy câu hỏi, lời giải, mốc phim thẳng từ `src/data/lessons`. Sửa nội dung bài học trên web xong thì xuất lại để Word và PDF luôn khớp với web:

```bash
node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/giao-an/xuat.mjs
```

Ghi thêm tên để xuất một phần: `giao-an-1 giao-an-2 giao-an-3 phuong-an huong-dan-ai don-xin-phep ra-soat phieu`. Riêng `phieu` (PDF trong `public/learning`) cần LibreOffice.

| Tệp | Việc |
|---|---|
| `khung.mjs` | Khổ giấy, phông, bảng, phiếu, chỉ số trên dưới |
| `mau.mjs` | Khối dùng chung: mục tiêu, hoạt động bốn bước, rubric TH1–TH10 |
| `tu-bai-hoc.mjs` | Đổi dữ liệu bài học thành bảng đáp án, phiếu, thẻ |
| `phieu.mjs` | Mọi phiếu phát cho học sinh và bài tập tình huống |
| `cong-cu-do.mjs` | Đề đo trước và sau, phiếu hỏi, quan sát, phỏng vấn, đồng thuận |
| `giao-an-*.mjs`, `phuong-an.mjs`, `huong-dan-ai.mjs`, `don-xin-phep.mjs`, `ra-soat.mjs` | Từng văn bản |
| `hinh.mjs` | Vẽ đồ thị và dải ảnh phim vào `hinh/` (cần bộ công cụ phim, xem `scripts/phim-hoat-hinh/README.md`) |

Bản đầy đủ nằm ở `docs/thuc-nghiem/`. **Đề đo và đáp án không được đưa vào `public/`**: trang giáo viên không có đăng nhập nên học sinh cũng tải được. `tests/teacher-files.test.ts` giữ điều này.
