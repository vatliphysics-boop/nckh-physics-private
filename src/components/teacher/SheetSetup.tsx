"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { setIdentity, useIdentity, useReady } from "@/components/lesson/work";
import { askSheet, collect, scriptWithKey } from "@/lib/lesson/sheet";
import { deploymentId, deploymentUrl } from "@/lib/lesson/submission";
import { ensureKey, saveAccess, useAccess } from "./sheet-access";
import styles from "./sheet.module.css";

const Window = ({ children }: { children: ReactNode }) => <div className={styles.window} aria-hidden="true"><i /><div>{children}</div></div>;
const Hot = ({ children }: { children: ReactNode }) => <span className={styles.hot}>{children}</span>;

/** Sáu bước nối Google Sheet, mỗi bước có hình phác đúng chỗ cần bấm. */
export function SheetSetup({ script }: { script: string }) {
  const [copied, setCopied] = useState(false);
  const [identity] = useIdentity(), ready = useReady();
  const [typed, setTyped] = useState<string | null>(null);
  const [check, setCheck] = useState<"" | "busy" | "ok" | "blind" | "fail">("");
  const access = useAccess();
  const text = typed ?? (ready && identity.deployment ? deploymentUrl(identity.deployment) : ""), id = text.trim() ? deploymentId(text) : null, wrong = text.trim() !== "" && !id;

  async function test() {
    if (!id) return;
    setCheck("busy");
    try {
      const answer: unknown = await (await fetch(deploymentUrl(id), { redirect: "follow", signal: AbortSignal.timeout(20000) })).json();
      if ((answer as { ok?: unknown } | null)?.ok !== true) { setCheck("fail"); return; }
      /* Hỏi thử một dòng rất xa: khoá đúng thì bảng tính trả lời danh sách rỗng. */
      setCheck(await collect(askSheet(id), access.key || ensureKey(), 1_000_000).then(() => "ok" as const, () => "blind" as const));
    } catch { setCheck("fail"); }
  }
  return <ol className={styles.guide}>
    <li><Window><p className={styles.sheetName}><Hot>Bài nộp Vật lí hạt nhân 12</Hot></p><div className={styles.grid}>{Array.from({ length: 20 }, (_, i) => <span key={i} />)}</div></Window>
      <h2>Tạo bảng tính</h2><p>Mở một Google Sheet mới, đặt tên cho dễ nhớ.</p></li>
    <li><Window><p className={styles.menu}><span>Dữ liệu</span><span>Công cụ</span><Hot>Tiện ích mở rộng</Hot></p><p className={styles.drop}><span>Tiện ích bổ sung</span><Hot>Apps Script</Hot></p></Window>
      <h2>Mở Apps Script</h2><p>Trên thanh menu, bấm <b>Tiện ích mở rộng</b> rồi chọn <b>Apps Script</b>.</p></li>
    <li><Window><p className={styles.menu}><Hot>Lưu</Hot><span>Chạy</span></p><pre className={styles.code}>{"var SHEET_NAME = 'Bài nộp';\nfunction doGet() { … }\nfunction doPost(e) { … }"}</pre></Window>
      <h2>Dán đoạn mã</h2><p>Xoá mã có sẵn, dán đoạn mã của web vào, bấm lưu.</p>
      <button type="button" className={styles.do} onClick={async () => { try { await navigator.clipboard.writeText(scriptWithKey(script, ensureKey())); setCopied(true); } catch { setCopied(false); } }}>{copied ? "Đã sao chép đoạn mã" : "Sao chép đoạn mã"}</button></li>
    <li><Window><p className={styles.menu}><span>Lưu</span><Hot>Triển khai</Hot></p><p className={styles.drop}><Hot>Tuỳ chọn triển khai mới</Hot><span>Chọn loại: <Hot>Ứng dụng web</Hot></span></p></Window>
      <h2>Bấm Triển khai</h2><p>Chọn <b>Tuỳ chọn triển khai mới</b>, loại <b>Ứng dụng web</b>.</p></li>
    <li><Window><dl className={styles.fields}><dt>Thực thi với tư cách</dt><dd><Hot>Tôi</Hot></dd><dt>Người có quyền truy cập</dt><dd><Hot>Bất kỳ ai</Hot></dd></dl></Window>
      <h2>Chọn đúng hai quyền</h2><p>Chọn <b>Tôi</b> và <b>Bất kỳ ai</b>, bấm Triển khai, rồi cấp quyền khi Google hỏi.</p>
      <p className={styles.tip}>Google báo “chưa xác minh ứng dụng” là bình thường, vì đoạn mã do chính thầy cô dán. Bấm <b>Nâng cao</b>, bấm dòng <b>Đi tới</b>, rồi <b>Cho phép</b>.</p></li>
    <li className={styles.last}><Window><p className={styles.url}>script.google.com/macros/s/…<Hot>/exec</Hot></p></Window>
      <h2>Dán đường dẫn vào đây</h2>
      <label htmlFor="duongdan" className="sr-only">Đường dẫn ứng dụng web</label>
      <input id="duongdan" value={text} placeholder="https://script.google.com/macros/s/…/exec" aria-invalid={wrong} onChange={event => { setTyped(event.target.value); setCheck(""); const next = deploymentId(event.target.value); if (next || !event.target.value.trim()) { setIdentity({ deployment: next ?? "" }); saveAccess({ deployment: next ?? "" }); } }} />
      <button type="button" className={styles.do} disabled={!id || check === "busy"} onClick={test}>{check === "busy" ? "Đang gọi bảng tính…" : "Kiểm tra"}</button>
      <p role="status">{wrong ? "Đường dẫn cần bắt đầu bằng https://script.google.com/macros/s/ và kết thúc bằng /exec."
        : check === "ok" ? <>Bảng tính đã trả lời. Từ giờ link thầy cô tạo ở <Link href="/giao-vien">trang giáo viên</Link> sẽ kèm nơi nhận bài, và <Link href="/giao-vien/tong-hop">bảng tổng hợp</Link> tự lấy bài của lớp về.</>
        : check === "blind" ? "Bảng tính nhận được bài, nhưng web chưa đọc được: đoạn mã đang chạy là bản cũ hoặc của máy khác. Sao chép lại ở bước 3, dán đè, lưu, rồi vào Triển khai, Quản lí các lần triển khai, bấm bút chì, chọn Phiên bản mới."
        : check === "fail" ? "Bảng tính chưa trả lời. Xem lại bước 5: quyền phải là “Bất kỳ ai”, rồi triển khai lại."
        : id ? "Đã lưu trên máy này. Bấm Kiểm tra để chắc chắn bảng tính trả lời." : "Web nhớ đường dẫn này trên máy của thầy cô."}</p></li>
  </ol>;
}
