import type { CSSProperties } from "react";
import styles from "./PageHeader.module.css";

interface PageHeaderProps {
  title: string;
  description?: string;
  emoji?: string;
  style?: CSSProperties;
}

export default function PageHeader({ title, description, emoji, style }: PageHeaderProps) {
  return (
    <div className={styles.header} style={style}>
      <div className="container">
        {emoji && <span className={styles.emoji} aria-hidden="true">{emoji}</span>}
        <h1 className={styles.title}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
    </div>
  );
}
