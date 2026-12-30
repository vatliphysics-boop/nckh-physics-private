# Học liệu số Vật lí hạt nhân 12

Web dạy và học chương Vật lí hạt nhân (bài 21 đến 25, SGK Kết nối tri thức) theo mô hình lớp học đảo ngược. Đề tài nghiên cứu khoa học sinh viên, Trường Đại học Sài Gòn, giảng viên hướng dẫn PGS.TS. Nguyễn Thị Nhị.

Giáo viên và học sinh không cần tài khoản. Cách dùng web gói trong một trang: `public/giao-vien/bang-tra-nhanh.pdf`. Bản có hình từng bước: `public/giao-vien/huong-dan-su-dung-web.pdf`.

## Trong kho có gì

| Muốn xem | Ở đâu |
|---|---|
| Trang web | `src/app`, `src/components` |
| Nội dung năm bài: hoạt động, câu hỏi, đáp án | `src/data/lessons` |
| Kho hơn 2 500 học liệu và bộ dựng kho | `scripts/kho`, tệp web đọc ở `public/kho` |
| Đề cương nghiên cứu, danh mục tài liệu tham khảo | `DE_CUONG_NGHIEN_CUU_HOAN_CHINH.docx`, `TAI_LIEU_THAM_KHAO_MENDELEY.ris`; bộ soạn ở `scripts/de-cuong` |
| Bài báo giáo dục, theo mẫu 2026 của Tạp chí Giáo dục: bản ẩn danh và bản đủ thông tin tác giả | `docs/bai-bao`; bộ soạn ở `scripts/bai-bao` |
| Giáo án, phụ lục bài 21–25 | Bản nộp giảng viên hướng dẫn: `docs/thuc-nghiem/ban-nop`; tệp tách cho web ở `public/giao-vien` |
| Phương án thực nghiệm, bộ công cụ, hồ sơ kiểm chứng | `docs/thuc-nghiem`; bộ soạn ở `scripts/giao-an` |
| Bộ công cụ thực nghiệm: bảng kiểm, phiếu hỏi, phiếu sản phẩm, đề đo, bảng mã SPSS | `docs/thuc-nghiem/bo-cong-cu-thuc-nghiem-su-pham.docx` |
| Phiếu khảo sát giáo viên, học sinh và mã tạo Google Form | `docs/khao-sat` |
| Năm phim hoạt hình, năm bài giảng viết bảng và bộ dựng phim | `public/videos/phim`, `public/videos/bai-giang`, `scripts/phim-hoat-hinh` |
| Năm bài giảng hoạt hình 3D, bộ dựng và mô hình 3D dùng chung với web | `public/videos/bai-giang-3d`, `scripts/phim-3d` |
| Bảng tra nhanh và cuốn hướng dẫn sử dụng web | `scripts/huong-dan`, bản Word ở `docs/huong-dan` |
| Đoạn mã nhận bài vào Google Sheet | `public/giao-vien/nop-bai.gs` |

## Đưa web lên mạng

Web đặt trên GitHub Pages, ngay trong kho này: miễn phí, không cần tài khoản nào khác.

1. Chủ kho làm một lần: mở **Settings**, **Pages**, ở ô **Source** chọn **GitHub Actions**.
2. Từ đó, mỗi lần nhánh `main` thay đổi, GitHub tự dựng web, đưa lên, rồi mở thử từng trang và từng tệp. Xem tiến trình ở thẻ **Actions**, khoảng năm phút là xong.

Địa chỉ: <https://vatliphysics-boop.github.io/nckh-physics-private/>. Phần cuối là tên kho; đổi tên kho thì địa chỉ đổi theo, web vẫn chạy.

| Cần biết | |
|---|---|
| Web có thể tắt | Gói GitHub miễn phí chỉ chạy Pages cho kho công khai. Chuyển kho sang riêng tư thì web tắt |
| Trợ lí Hỏi gợi ý | Dùng gợi ý soạn sẵn. Nơi này không có máy chủ nên không gọi AI trả lời tự do |
| Giới hạn | Cả web tối đa 1 GB, đang khoảng 360 MB. Khoảng 100 GB dữ liệu mỗi tháng; xem trọn năm phim bản nhẹ hết khoảng 30 MB |
| Chạy thử trên máy | `node scripts/web-tinh/dung.mjs --goc /nckh-physics-private`, rồi `node scripts/web-tinh/phuc-vu.mjs` |

### Cách khác: Vercel

Địa chỉ ngắn hơn, đổi lại phải có tài khoản Vercel.

1. Mở [vercel.com/new](https://vercel.com/new), chọn đăng nhập bằng GitHub, dùng đúng tài khoản đang giữ kho này. Hỏi gói thì chọn **Hobby** (miễn phí, dành cho việc không thu tiền).
2. Lần đầu, Vercel xin quyền vào GitHub: chọn **Only select repositories**, chọn `nckh-physics-private`, rồi bấm **Install**.
3. Bấm **Import** ở dòng `nckh-physics-private`.
4. Đặt tên dự án ngắn gọn, vì tên này thành địa chỉ web, ví dụ `vat-li-hat-nhan-12`. Các ô khác để nguyên, không cần điền biến môi trường nào.
5. Bấm **Deploy**, đợi vài phút.
6. Lấy địa chỉ ngắn ở mục **Domains**, kiểu `vat-li-hat-nhan-12.vercel.app`. Đừng gửi địa chỉ dài có mã lạ: người khác mở có thể bị đòi đăng nhập Vercel.
7. Mở địa chỉ ngắn trong cửa sổ ẩn danh, vào **Giáo viên**, tải thử một giáo án, rồi mở bài 23 trên điện thoại.

| Gặp chuyện | Làm thế này |
|---|---|
| Không thấy kho trong danh sách | Vào phần cài đặt ứng dụng Vercel trên GitHub, thêm `nckh-physics-private`, lưu lại rồi tải lại trang Vercel |
| Mở địa chỉ ngắn mà bị đòi đăng nhập Vercel | Trong dự án, vào **Settings**, **Deployment Protection**, tắt **Vercel Authentication** |
| Báo người viết commit không có quyền | Mở một tệp trên GitHub bằng tài khoản của mình, sửa một chữ, bấm Commit. Vercel dựng lại từ commit đó |

Nối xong thì mỗi lần nhánh `main` thay đổi, web tự cập nhật. Đã dựng thử sạch với Node 22, 24 và 26.

## Chạy trên máy

```sh
npm ci
npm run dev
```

## Sửa xong thì chạy lại gì

| Vừa sửa | Chạy |
|---|---|
| Giáo án, phụ lục, phiếu in | Sửa tệp Word trong `docs/thuc-nghiem/ban-nop`, rồi chạy `python3 -I scripts/giao-an/tach-ban-nop.py`. `tests/teacher-files.test.ts` báo chỗ nào khác với web |
| Phương án thực nghiệm, bộ công cụ, hồ sơ | `node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/giao-an/xuat.mjs` |
| Món trong kho học liệu, bài dạy dựng sẵn | Xem `scripts/kho/README.md` |
| Phim, nhân vật, hình minh hoạ | Xem `scripts/phim-hoat-hinh/README.md`, `scripts/phim-3d/README.md`, rồi chạy `scripts/kho/dung.mjs` và ba bộ soạn Word bên dưới vì trong đó có số phút của phim |
| Đề cương, bài báo, bộ công cụ | Lệnh như dòng đầu, đổi tệp thành `scripts/de-cuong/xuat.mjs`, `scripts/bai-bao/xuat.mjs`. Bộ công cụ đi cùng giáo án |
| Giao diện web | `scripts/huong-dan/chup.mjs` rồi `scripts/huong-dan/dung.mjs` để cuốn hướng dẫn và bảng tra nhanh có hình mới |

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
