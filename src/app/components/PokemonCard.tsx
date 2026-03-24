import Link from "next/link";
import styles from "./PokemonCard.module.css";
import TypeBadge from "./TypeBadge";

interface PokemonType {
  type: { name: string };
}

interface PokemonCardProps {
  id: number;
  name: string;
  nameEs?: string;
  types: PokemonType[];
  spriteUrl: string;
}

export default function PokemonCard({ id, name, nameEs, types, spriteUrl }: PokemonCardProps) {
  const primaryType = types[0]?.type.name ?? "normal";
  const displayName = nameEs ?? capitalize(name);

  return (
    <Link
      href={`/pokemon/${name}`}
      className={styles.card}
      style={{ "--type-color": `var(--type-${primaryType})` } as React.CSSProperties}
    >
      <div className={styles.spriteWrap}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={spriteUrl}
          alt={displayName}
          width={96}
          height={96}
          className={styles.sprite}
          loading="lazy"
        />
      </div>
      <div className={styles.info}>
        <span className={styles.number}>#{String(id).padStart(4, "0")}</span>
        <h3 className={styles.name}>{displayName}</h3>
        <div className={styles.types}>
          {types.map((t) => (
            <TypeBadge key={t.type.name} typeName={t.type.name} />
          ))}
        </div>
      </div>
    </Link>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");
}
