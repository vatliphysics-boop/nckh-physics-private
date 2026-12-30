import { Rich } from "@/components/lesson/Rich";
import type { ScientistItem } from "@/lib/library/items";
import { Signature } from "./Signature";
import styles from "./scientist.module.css";

/** Ảnh chân dung cắt sẵn 4 × 5. */
export function Portrait({ name, lazy = false }: { name: string; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- ảnh nhỏ đã nén sẵn
  return <img src={`/nha-khoa-hoc/${name}.webp`} alt="" width={480} height={600} decoding="async" loading={lazy ? "lazy" : undefined} />;
}
/** Một nhà khoa học: ảnh, năm, hình động thí nghiệm của người ấy, đã làm gì, làm bằng cách nào, nhờ đó ta biết điều gì. */
export function ScientistCard({ who, name = false, children }: { who: Pick<ScientistItem, "ma" | "ten" | "song" | "nuoc" | "giai" | "nam" | "anh" | "nguonAnh" | "viec" | "cach" | "y">; /** Hiện tên ở đầu thẻ; trang đã có tiêu đề thì thôi. */ name?: boolean; /** Câu hỏi và gợi ý đặt dưới phần chữ. */ children?: React.ReactNode }) {
  return <article className={styles.card}>
    <header><div>{who.anh.map(x => <Portrait key={x} name={x} />)}</div><div><p className={styles.year}>{who.nam}</p>{name && <h2>{who.ten}</h2>}<p>{who.song}. {who.nuoc[0].toUpperCase() + who.nuoc.slice(1)}.{who.giai && ` ${who.giai}.`}</p><p className={styles.credit}>{who.nguonAnh}</p></div></header>
    <Signature key={who.ma} who={who.ma} />
    <dl><div><dt>Đã làm gì</dt><dd><Rich text={who.viec} /></dd></div><div><dt>Làm bằng cách nào</dt><dd><Rich text={who.cach} /></dd></div><div><dt>Nhờ đó ta biết</dt><dd><Rich text={who.y} /></dd></div></dl>
    {children && <div className={styles.ask}>{children}</div>}
  </article>;
}
