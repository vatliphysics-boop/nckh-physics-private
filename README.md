# Học liệu số Vật lí hạt nhân 12

Web dạy và học chương Vật lí hạt nhân (bài 21 đến 25, SGK Kết nối tri thức) theo mô hình lớp học đảo ngược. Đề tài nghiên cứu khoa học sinh viên, Trường Đại học Sài Gòn, giảng viên hướng dẫn PGS.TS. Nguyễn Thị Nhị.

Giáo viên và học sinh không cần tài khoản. Cách dùng web, có hình từng bước: `public/giao-vien/huong-dan-su-dung-web.pdf`.

## Trong kho có gì

| Muốn xem | Ở đâu |
|---|---|
| Trang web | `src/app`, `src/components` |
| Nội dung năm bài: hoạt động, câu hỏi, đáp án | `src/data/lessons` |
| Giáo án, phụ lục, phương án thực nghiệm, đề đo | `docs/thuc-nghiem` |
| Bộ soạn giáo án Word | `scripts/giao-an` |
| Năm phim hoạt hình và bộ dựng phim | `public/videos/phim`, `scripts/phim-hoat-hinh` |
| Cuốn hướng dẫn sử dụng web | `scripts/huong-dan`, bản Word ở `docs/huong-dan` |
| Đoạn mã nhận bài vào Google Sheet | `public/giao-vien/nop-bai.gs` |

## Đưa web lên mạng bằng Vercel

1. Vào [vercel.com](https://vercel.com), đăng nhập bằng tài khoản GitHub đang giữ kho này.
2. Bấm **Add New**, chọn **Project**, tìm `nckh-physics-private` rồi bấm **Import**.
3. Để nguyên mọi ô. Không cần điền biến môi trường nào.
4. Bấm **Deploy**, đợi tới khi Vercel báo xong và hiện địa chỉ web.
5. Mở địa chỉ đó, vào **Giáo viên**, tải thử một giáo án, rồi gửi link bài 23 sang điện thoại để xem thử.

Vercel lấy bản trên nhánh `main`. Nhánh khác thì Vercel tạo một địa chỉ xem trước riêng. Kho mã để riêng tư vẫn đưa web lên được.

## Chạy trên máy

```sh
npm ci
npm run dev
```

## Sửa xong thì chạy lại gì

| Vừa sửa | Chạy |
|---|---|
| Nội dung bài học | `node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/giao-an/xuat.mjs` để Word và phiếu in khớp với web |
| Phim, nhân vật, hình minh hoạ | Xem `scripts/phim-hoat-hinh/README.md` |
| Giao diện web | `scripts/huong-dan/chup.mjs` rồi `scripts/huong-dan/dung.mjs` để cuốn hướng dẫn có hình mới |

## Kiểm tra

```sh
npm run typecheck
npm test
npm run lint
npm run build
```

`tests/unified-question-bank.test.ts` có một mục cần dữ liệu sách không được phép đưa vào kho, nên mục đó báo lỗi trên bản sao sạch.

## Quy tắc

- Đề đo, đáp án, bảng mã học sinh chỉ để trong `docs/thuc-nghiem`, không đưa vào `public`: ai cũng mở được `public`.
- Không đưa lên đây họ tên, điểm, hình ảnh học sinh, mật khẩu, tệp `.env`, sách hoặc bản quét chưa có quyền dùng.
- Mô phỏng ghi rõ là dữ liệu mô hình. Chưa thực nghiệm thì không ghi nhận định về hiệu quả.

Cổng đăng nhập cũ dùng Supabase (`src/app/student`, `src/app/teacher`, `supabase/`) không còn được web dẫn tới, mã giữ lại để tham khảo. Ghi chép kĩ thuật trước tháng 12/2026 ở `docs/archive/README-truoc-12-2026.md`.
