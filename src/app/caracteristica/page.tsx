import Link from "next/link";
import PageHeader from "../components/PageHeader";
import styles from "./page.module.css";

const POKE_API = "https://pokeapi.co/api/v2";

const STAT_NAMES_ES: Record<string, string> = {
  hp: "PS",
  attack: "Ataque",
  defense: "Defensa",
  "special-attack": "At. Especial",
  "special-defense": "Def. Especial",
  speed: "Velocidad",
};

const STAT_COLORS: Record<string, string> = {
  hp: "var(--stat-hp)",
  attack: "var(--stat-attack)",
  defense: "var(--stat-defense)",
  "special-attack": "var(--stat-special-attack)",
  "special-defense": "var(--stat-special-defense)",
  speed: "var(--stat-speed)",
};

interface CharacteristicItem {
  url: string;
}

interface CharacteristicDetail {
  id: number;
  gene_modulo: number;
  highest_stat: { name: string };
  descriptions: { description: string; language: { name: string } }[];
}

async function fetchCharacteristics() {
  const res = await fetch(`${POKE_API}/characteristic?limit=30`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) throw new Error("Error fetching characteristics");
  return res.json() as Promise<{ count: number; results: CharacteristicItem[] }>;
}

async function fetchCharacteristic(id: number): Promise<CharacteristicDetail> {
  const res = await fetch(`${POKE_API}/characteristic/${id}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) throw new Error(`Error fetching characteristic ${id}`);
  return res.json();
}

function extractIdFromUrl(url: string): number {
  return parseInt(url.split("/").filter(Boolean).pop() ?? "1", 10);
}

export default async function CaracteristicaListPage() {
  const list = await fetchCharacteristics();
  const ids = list.results.map((r) => extractIdFromUrl(r.url));
  const details = await Promise.all(ids.map(fetchCharacteristic));

  // Group by highest_stat
  const grouped: Record<string, CharacteristicDetail[]> = {};
  for (const c of details) {
    const stat = c.highest_stat.name;
    if (!grouped[stat]) grouped[stat] = [];
    grouped[stat].push(c);
  }

  return (
    <div>
      <PageHeader
        emoji="⭐"
        title="Características"
        description="Las 30 características determinan qué estadística es destaca un Pokémon según su IV más alto."
      />
      <div className="container">
        <div className={styles.sections}>
          {Object.entries(grouped).map(([stat, chars]) => (
            <div key={stat} className={styles.statGroup}>
              <h2
                className={styles.statTitle}
                style={{ "--stat-color": STAT_COLORS[stat] ?? "#999" } as React.CSSProperties}
              >
                {STAT_NAMES_ES[stat] ?? stat}
              </h2>
              <div className={styles.charsGrid}>
                {chars.sort((a, b) => a.gene_modulo - b.gene_modulo).map((c) => {
                  const descEs = c.descriptions.find((d) => d.language.name === "es");
                  const descEn = c.descriptions.find((d) => d.language.name === "en");
                  const desc = descEs?.description ?? descEn?.description ?? "Sin descripción";
                  return (
                    <Link
                      key={c.id}
                      href={`/caracteristica/${c.id}`}
                      className={styles.charCard}
                      style={{ "--stat-color": STAT_COLORS[stat] ?? "#999" } as React.CSSProperties}
                    >
                      <span className={styles.charId}>#{c.id} — IV mod {c.gene_modulo}</span>
                      <p className={styles.charDesc}>{desc}</p>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
