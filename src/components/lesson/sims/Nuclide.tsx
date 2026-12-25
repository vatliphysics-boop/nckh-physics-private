import styles from "./sims.module.css";

/** Kí hiệu hạt nhân: số khối ở trên, số proton ở dưới, đứng trước kí hiệu nguyên tố. */
export function Nuclide({ a, z, symbol, big = false }: { a: number | string; z: number | string; symbol: string; big?: boolean }) {
  return <span className={styles.nuclide} data-big={big}><span><i>{a}</i><i>{z}</i></span>{symbol}</span>;
}
