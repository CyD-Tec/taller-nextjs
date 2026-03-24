import Link from "next/link";
import PageHeader from "@/app/components/PageHeader";
import styles from "./page.module.css";

interface GenerationListItem {
  name: string;
  url: string;
}

const GEN_INFO: Record<
  string,
  { label: string; region: string; games: string; emoji: string; color: string }
> = {
  "generation-i": {
    label: "Generación I",
    region: "Kanto",
    games: "Rojo, Azul, Amarillo",
    emoji: "🔴",
    color: "#e74c3c",
  },
  "generation-ii": {
    label: "Generación II",
    region: "Johto",
    games: "Oro, Plata, Cristal",
    emoji: "🪙",
    color: "#f39c12",
  },
  "generation-iii": {
    label: "Generación III",
    region: "Hoenn",
    games: "Rubí, Zafiro, Esmeralda",
    emoji: "💎",
    color: "#27ae60",
  },
  "generation-iv": {
    label: "Generación IV",
    region: "Sinnoh",
    games: "Diamante, Perla, Platino",
    emoji: "💠",
    color: "#2980b9",
  },
  "generation-v": {
    label: "Generación V",
    region: "Teselia",
    games: "Negro, Blanco",
    emoji: "⬛",
    color: "#34495e",
  },
  "generation-vi": {
    label: "Generación VI",
    region: "Kalos",
    games: "X, Y",
    emoji: "🔵",
    color: "#8e44ad",
  },
  "generation-vii": {
    label: "Generación VII",
    region: "Alola",
    games: "Sol, Luna",
    emoji: "🌺",
    color: "#e67e22",
  },
  "generation-viii": {
    label: "Generación VIII",
    region: "Galar",
    games: "Espada, Escudo",
    emoji: "⚔️",
    color: "#16a085",
  },
  "generation-ix": {
    label: "Generación IX",
    region: "Paldea",
    games: "Escarlata, Púrpura",
    emoji: "🌙",
    color: "#c0392b",
  },
};

export const metadata = {
  title: "Generaciones | Pokédex",
  description: "Explora los Pokémon por generación",
};

export default async function GeneracionPage() {
  const res = await fetch("https://pokeapi.co/api/v2/generation?limit=20", {
    next: { revalidate: 86400 },
  });
  const data: { results: GenerationListItem[] } = await res.json();

  return (
    <>
      <PageHeader
        emoji="🏆"
        title="Generaciones"
        description="Explora los Pokémon por generación y región"
      />

      <main className="container">
        <div className={styles.genGrid}>
          {data.results.map((gen) => {
            const info = GEN_INFO[gen.name];
            if (!info) return null;
            return (
              <Link
                key={gen.name}
                href={`/generacion/${gen.name}`}
                className={styles.genCard}
                style={{ "--gen-color": info.color } as React.CSSProperties}
              >
                <span className={styles.genEmoji}>{info.emoji}</span>
                <h2 className={styles.genLabel}>{info.label}</h2>
                <p className={styles.genRegion}>{info.region}</p>
                <p className={styles.genGames}>{info.games}</p>
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}
