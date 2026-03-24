import styles from "./TypeBadge.module.css";

const TYPE_NAMES_ES: Record<string, string> = {
  normal: "Normal",
  fire: "Fuego",
  water: "Agua",
  electric: "Eléctrico",
  grass: "Planta",
  ice: "Hielo",
  fighting: "Lucha",
  poison: "Veneno",
  ground: "Tierra",
  flying: "Volador",
  psychic: "Psíquico",
  bug: "Bicho",
  rock: "Roca",
  ghost: "Fantasma",
  dragon: "Dragón",
  dark: "Siniestro",
  steel: "Acero",
  fairy: "Hada",
  stellar: "Estelar",
  unknown: "???",
};

interface TypeBadgeProps {
  typeName: string;
  size?: "sm" | "md";
}

export default function TypeBadge({ typeName, size = "sm" }: TypeBadgeProps) {
  const label = TYPE_NAMES_ES[typeName] ?? capitalize(typeName);
  return (
    <span
      className={`${styles.badge} ${size === "md" ? styles.md : ""}`}
      style={{ "--badge-color": `var(--type-${typeName}, #999)` } as React.CSSProperties}
    >
      {label}
    </span>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
