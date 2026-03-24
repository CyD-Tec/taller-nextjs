import Link from "next/link";
import styles from "./Pagination.module.css";

interface PaginationProps {
  currentOffset: number;
  limit: number;
  total: number;
  basePath: string;
  extraParams?: Record<string, string>;
}

export default function Pagination({
  currentOffset,
  limit,
  total,
  basePath,
  extraParams = {},
}: PaginationProps) {
  const hasPrev = currentOffset > 0;
  const hasNext = currentOffset + limit < total;
  const currentPage = Math.floor(currentOffset / limit) + 1;
  const totalPages = Math.ceil(total / limit);

  function buildUrl(offset: number) {
    const params = new URLSearchParams({ ...extraParams, offset: String(offset), limit: String(limit) });
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className={styles.wrap}>
      {hasPrev ? (
        <Link href={buildUrl(currentOffset - limit)} className={styles.btn}>
          ← Anterior
        </Link>
      ) : (
        <span className={`${styles.btn} ${styles.disabled}`}>← Anterior</span>
      )}

      <span className={styles.info}>
        Página {currentPage} de {totalPages}
      </span>

      {hasNext ? (
        <Link href={buildUrl(currentOffset + limit)} className={styles.btn}>
          Siguiente →
        </Link>
      ) : (
        <span className={`${styles.btn} ${styles.disabled}`}>Siguiente →</span>
      )}
    </div>
  );
}
