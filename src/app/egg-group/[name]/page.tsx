import Link from "next/link";
import PageHeader from "../../components/PageHeader";
import PokemonCard from "../../components/PokemonCard";
import styles from "../page.module.css";

const POKE_API = "https://pokeapi.co/api/v2";

const EGG_GROUP_NAMES_ES: Record<string, string> = {
  monster: "Monstruo", water1: "Agua 1", water2: "Agua 2", water3: "Agua 3",
  bug: "Bicho", flying: "Volador", field: "Campo", fairy: "Hada",
  grass: "Planta", "human-like": "Humanoide", mineral: "Mineral",
  amorphous: "Amorfo", ditto: "Ditto", dragon: "Dragón", undiscovered: "Sin descubrir",
};

interface EggGroupData {
  name: string;
  pokemon_species: { name: string; url: string }[];
}

interface PokemonData {
  id: number;
  name: string;
  sprites: { front_default: string | null };
  types: { type: { name: string } }[];
}

async function fetchEggGroup(name: string): Promise<EggGroupData | null> {
  const res = await fetch(`${POKE_API}/egg-group/${name}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json();
}

async function fetchPokemon(name: string): Promise<PokemonData | null> {
  try {
    const res = await fetch(`${POKE_API}/pokemon/${name}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

interface Props {
  params: Promise<{ name: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  const nameEs = EGG_GROUP_NAMES_ES[name] ?? name;
  return { title: `Grupo Huevo: ${nameEs} — Pokédex` };
}

export default async function EggGroupDetailPage({ params }: Props) {
  const { name } = await params;
  const group = await fetchEggGroup(name);

  if (!group) {
    return (
      <div className="container" style={{ paddingTop: "var(--space-12)", textAlign: "center" }}>
        <h1>Grupo huevo no encontrado</h1>
        <Link href="/egg-group">← Volver</Link>
      </div>
    );
  }

  const nameEs = EGG_GROUP_NAMES_ES[name] ?? name;

  // Fetch first 48 pokemon details
  const slice = group.pokemon_species.slice(0, 48);
  const pokemonList = await Promise.all(slice.map((s) => fetchPokemon(s.name)));
  const valid = pokemonList.filter((p): p is PokemonData => p !== null);

  return (
    <div>
      <PageHeader
        emoji="🥚"
        title={`Grupo Huevo: ${nameEs}`}
        description={`${group.pokemon_species.length} Pokémon en este grupo de reproducción.`}
      />
      <div className="container">
        <Link href="/egg-group" className={styles.backLink}>← Todos los grupos</Link>
        <div className={styles.pokemonGrid}>
          {valid.map((p) => (
            <PokemonCard
              key={p.id}
              id={p.id}
              name={p.name}
              types={p.types}
              spriteUrl={
                p.sprites.front_default ??
                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`
              }
            />
          ))}
        </div>
        {group.pokemon_species.length > 48 && (
          <p style={{ textAlign: "center", color: "var(--poke-gray-600)", paddingBottom: "var(--space-8)" }}>
            Mostrando 48 de {group.pokemon_species.length} Pokémon
          </p>
        )}
      </div>
    </div>
  );
}
