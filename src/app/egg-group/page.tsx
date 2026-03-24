import Link from "next/link";
import PageHeader from "../components/PageHeader";
import styles from "./page.module.css";

const POKE_API = "https://pokeapi.co/api/v2";

const EGG_GROUP_NAMES_ES: Record<string, string> = {
  monster: "Monstruo",
  water1: "Agua 1",
  water2: "Agua 2",
  water3: "Agua 3",
  bug: "Bicho",
  flying: "Volador",
  field: "Campo",
  fairy: "Hada",
  grass: "Planta",
  "human-like": "Humanoide",
  mineral: "Mineral",
  amorphous: "Amorfo",
  ditto: "Ditto",
  dragon: "Dragón",
  undiscovered: "Sin descubrir",
};

const EGG_GROUP_EMOJIS: Record<string, string> = {
  monster: "🦎", water1: "🐟", water2: "🐠", water3: "🦑",
  bug: "🐛", flying: "🦅", field: "🐮", fairy: "🧚",
  grass: "🌿", "human-like": "🧍", mineral: "⛏️",
  amorphous: "👻", ditto: "💜", dragon: "🐉", undiscovered: "🥚",
};

interface EggGroupItem {
  name: string;
  url: string;
}

interface EggGroupDetail {
  name: string;
  pokemon_species: { name: string }[];
}

async function fetchEggGroups() {
  const res = await fetch(`${POKE_API}/egg-group?limit=20`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) throw new Error("Error fetching egg groups");
  return res.json() as Promise<{ results: EggGroupItem[] }>;
}

async function fetchEggGroupDetail(name: string): Promise<EggGroupDetail> {
  const res = await fetch(`${POKE_API}/egg-group/${name}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) throw new Error(`Error fetching ${name}`);
  return res.json();
}

export default async function EggGroupListPage() {
  const list = await fetchEggGroups();
  const details = await Promise.all(
    list.results.map((g) => fetchEggGroupDetail(g.name))
  );

  return (
    <div>
      <PageHeader
        emoji="🥚"
        title="Grupos Huevo"
        description="Pokémon agrupados por su compatibilidad de reproducción."
      />
      <div className="container">
        <div className={styles.grid}>
          {details.map((group) => {
            const nameEs = EGG_GROUP_NAMES_ES[group.name] ?? group.name;
            const emoji = EGG_GROUP_EMOJIS[group.name] ?? "🥚";
            return (
              <Link
                key={group.name}
                href={`/egg-group/${group.name}`}
                className={styles.card}
              >
                <span className={styles.emoji} aria-hidden="true">{emoji}</span>
                <h2 className={styles.cardName}>{nameEs}</h2>
                <p className={styles.cardCount}>{group.pokemon_species.length} Pokémon</p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
