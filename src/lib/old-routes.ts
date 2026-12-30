/** Link cũ đã in trong báo cáo, kế hoạch và tin nhắn vẫn mở đúng nội dung mới. */
type Rule = { source: string; destination: string; permanent: false; has?: { type: "query"; key: string; value: string }[] };
const byLesson = (source: string): Rule => ({ source, has: [{ type: "query", key: "bai", value: "(?<code>B2[1-5])" }], destination: "/bai-hoc/:code", permanent: false });
const to = (source: string, destination: string): Rule => ({ source, destination, permanent: false });

export const OLD_ROUTES: Rule[] = [
  to("/demo-lesson", "/bai-hoc/B23"),
  ...["/hoc-lieu/truc-quan", "/hoc-lieu/phong-hat-nhan", "/hoc-lieu/ai"].flatMap(path => [byLesson(path), to(path, "/bai-hoc")]),
  to("/hoc-lieu/chuong-trinh", "/bai-hoc"),
  to("/hoc-lieu/lop-hoc-dao-nguoc", "/giao-vien"),
  to("/hoc-lieu/soan-ke-hoach", "/giao-vien/soan-ke-hoach"),
  to("/hoc-lieu/ai-giao-vien", "/giao-vien/tao-de"),
  /* Năm video bài giảng cũ đã thay bằng bài giảng dựng lại. */
  ...[[".mp4", ".mp4"], [".vi.vtt", ".vi.vtt"], [".jpg", ".webp"]].map(([old, now]) => to(`/videos/nuclear-lessons/:bai(b2[1-5])${old}`, `/videos/bai-giang/:bai${now}`)),
];
