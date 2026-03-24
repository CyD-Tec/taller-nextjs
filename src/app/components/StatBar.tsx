import styles from "./StatBar.module.css";

const STAT_CONFIG: Record<string, { label: string; color: string }> = {
  hp: { label: "PS", color: "var(--stat-hp)" },
  attack: { label: "ATQ", color: "var(--stat-attack)" },
  defense: { label: "DEF", color: "var(--stat-defense)" },
  "special-attack": { label: "ATQ. ESP.", color: "var(--stat-special-attack)" },
  "special-defense": { label: "DEF. ESP.", color: "var(--stat-special-defense)" },
  speed: { label: "VEL", color: "var(--stat-speed)" },
};

const MAX_STAT = 255;

interface StatBarProps {
  statName: string;
  value: number;
}

export default function StatBar({ statName, value }: StatBarProps) {
  const config = STAT_CONFIG[statName] ?? { label: statName.toUpperCase(), color: "var(--poke-gray-400)" };
  const pct = Math.min((value / MAX_STAT) * 100, 100);

  return (
    <div className={styles.row}>
      <span className={styles.label}>{config.label}</span>
      <span className={styles.value}>{value}</span>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{
            width: `${pct}%`,
            backgroundColor: config.color,
          }}
        />
      </div>
    </div>
  );
}
