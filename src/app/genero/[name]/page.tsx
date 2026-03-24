import Link from "next/link";
import PageHeader from "../../components/PageHeader";
import PokemonCard from "../../components/PokemonCard";
import styles from "../page.module.css";

const POKE_API = "https://pokeapi.co/api/v2";

const GENDER_LABELS: Record<string, { label: string; symbol: string }> = {
  male: { label: "Macho", symbol: "♂" },
  female: { label: "Hembra", symbol: "♀" },
  genderless: { label: "Asexuados", symbol: "⚲" },
};

interface GenderSpeciesEntry {
  pokemon_species_details: { rate: number };
  pokemon_species: { name: string; url: string };
}

interface GenderData {
  name: string;
  pokemon_species_details: GenderSpeciesEntry[];
}

interface PokemonData {
  id: number;
  name: string;
  sprites: { front_default: string | null };
  types: { type: { name: string } }[];
}

async function fetchGender(name: string): Promise<GenderData | null> {
  const res = await fetch(`${POKE_API}/gender/${name}`, {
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
  const label = GENDER_LABELS[name]?.label ?? name;
  return { title: `Género: ${label} — Pokédex` };
}

export default async function GeneroDetailPage({ params }: Props) {
  const { name } = await params;
  const gender = await fetchGender(name);

  if (!gender) {
    return (
      <div className="container" style={{ paddingTop: "var(--space-12)", textAlign: "center" }}>
        <h1>Género no encontrado</h1>
        <Link href="/genero">← Volver</Link>
      </div>
    );
  }

  const info = GENDER_LABELS[name] ?? { label: name, symbol: "?" };
  const speciesList = gender.pokemon_species_details.map((e) => e.pokemon_species);
  const slice = speciesList.slice(0, 60);

  const pokemonList = await Promise.all(slice.map((s) => fetchPokemon(s.name)));
  const valid = pokemonList.filter((p): p is PokemonData => p !== null);

  return (
    <div>
      <PageHeader
        emoji={info.symbol}
        title={`Pokémon ${info.label}`}
        description={`${speciesList.length} Pokémon clasificados como ${info.label.toLowerCase()}.`}
      />
      <div className="container">
        <Link href="/genero" className={styles.backLink}>← Todos los géneros</Link>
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
        {speciesList.length > 60 && (
          <p style={{ textAlign: "center", color: "var(--poke-gray-600)", paddingBottom: "var(--space-8)" }}>
            Mostrando 60 de {speciesList.length} Pokémon
          </p>
        )}
      </div>
    </div>
  );
}
