/** Tạo tệp ngay trên trình duyệt. Không gửi tệp qua máy chủ nên không hỏng khi chạy nhiều máy chủ song song. */
export async function createWordDownload(blob: Blob, name: string) {
  if (!blob.size) throw new Error("Chưa tạo được nội dung Word.");
  if (!/^[\p{L}\p{N} _.-]{1,140}\.docx$/u.test(name)) throw new Error("Tên tệp Word chưa hợp lệ.");
  return { url: URL.createObjectURL(blob), name };
}
export function startWordDownload(file: { url: string; name: string }) {
  const link = document.createElement("a");
  link.href = file.url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
