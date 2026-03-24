import { notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/app/components/PageHeader";
import PokemonCard from "@/app/components/PokemonCard";
import styles from "../page.module.css";

interface Generation {
  id: number;
  name: string;
  pokemon_species: { name: string; url: string }[];
}

interface PokemonDetail {
  id: number;
  name: string;
  types: { type: { name: string } }[];
}

const LIMIT = 60;

const GEN_INFO: Record<
  string,
  { label: string; region: string; games: string; color: string }
> = {
  "generation-i": { label: "Generación I", region: "Kanto", games: "Rojo, Azul, Amarillo", color: "#e74c3c" },
  "generation-ii": { label: "Generación II", region: "Johto", games: "Oro, Plata, Cristal", color: "#f39c12" },
  "generation-iii": { label: "Generación III", region: "Hoenn", games: "Rubí, Zafiro, Esmeralda", color: "#27ae60" },
  "generation-iv": { label: "Generación IV", region: "Sinnoh", games: "Diamante, Perla, Platino", color: "#2980b9" },
  "generation-v": { label: "Generación V", region: "Teselia", games: "Negro, Blanco", color: "#34495e" },
  "generation-vi": { label: "Generación VI", region: "Kalos", games: "X, Y", color: "#8e44ad" },
  "generation-vii": { label: "Generación VII", region: "Alola", games: "Sol, Luna", color: "#e67e22" },
  "generation-viii": { label: "Generación VIII", region: "Galar", games: "Espada, Escudo", color: "#16a085" },
  "generation-ix": { label: "Generación IX", region: "Paldea", games: "Escarlata, Púrpura", color: "#c0392b" },
};

async function getGeneration(name: string): Promise<Generation | null> {
  const res = await fetch(`https://pokeapi.co/api/v2/generation/${name}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const info = GEN_INFO[name];
  if (!info) return { title: "Generación no encontrada" };
  return {
    title: `${info.label} — ${info.region} | Pokédex`,
    description: `Pokémon de ${info.label}: ${info.region} (${info.games})`,
  };
}

export default async function GeneracionDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const info = GEN_INFO[name];
  if (!info) notFound();

  const gen = await getGeneration(name);
  if (!gen) notFound();

  const total = gen.pokemon_species.length;
  // Sort by pokedex number extracted from URL
  const sorted = [...gen.pokemon_species].sort((a, b) => {
    const idA = parseInt(a.url.split("/").filter(Boolean).pop()!);
    const idB = parseInt(b.url.split("/").filter(Boolean).pop()!);
    return idA - idB;
  });
  const slice = sorted.slice(0, LIMIT);

  // Species URL -> pokemon URL (same id)
  const pokemonDetails = await Promise.all(
    slice.map(async (species) => {
      const id = parseInt(species.url.split("/").filter(Boolean).pop()!);
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, {
        next: { revalidate: 86400 },
      });
      return res.ok ? (res.json() as Promise<PokemonDetail>) : null;
    })
  );
  const validPokemon = pokemonDetails.filter(Boolean) as PokemonDetail[];

  return (
    <>
      <PageHeader
        title={`${info.label} — ${info.region}`}
        description={info.games}
        style={{ "--gen-color": info.color } as React.CSSProperties}
      />

      <main className="container">
        <Link href="/generacion" className={styles.backLink}>
          ← Todas las generaciones
        </Link>

        <div className={styles.detailContent}>
          <div>
            <h2 className={styles.sectionTitle}>Pokémon de {info.label}</h2>
            {total > LIMIT && (
              <p className={styles.countNote}>
                Mostrando {LIMIT} de {total} Pokémon
              </p>
            )}
            <div className={styles.pokemonGrid}>
              {validPokemon.map((p) => (
                <PokemonCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  types={p.types}
                  spriteUrl={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`}
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
