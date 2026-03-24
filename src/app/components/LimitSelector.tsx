"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import styles from "./LimitSelector.module.css";

const OPTIONS = [12, 24, 48, 96];

interface LimitSelectorProps {
  currentLimit: number;
}

export default function LimitSelector({ currentLimit }: LimitSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("limit", e.target.value);
      // Reset to first page when limit changes
      params.delete("offset");
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  return (
    <div className={styles.wrap}>
      <label htmlFor="limit-select" className={styles.label}>
        Por página
      </label>
      <select
        id="limit-select"
        className={styles.select}
        value={currentLimit}
        onChange={handleChange}
      >
        {OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  );
}
