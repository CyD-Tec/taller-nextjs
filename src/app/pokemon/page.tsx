import { Suspense } from "react";
import PageHeader from "../components/PageHeader";
import PokemonCard from "../components/PokemonCard";
import Pagination from "../components/Pagination";
import SearchInput from "../components/SearchInput";
import LimitSelector from "../components/LimitSelector";
import PokemonLiveSearch from "../components/PokemonLiveSearch";
import styles from "./page.module.css";

const DEFAULT_LIMIT = 24;
const VALID_LIMITS = [12, 24, 48, 96];
const POKE_API = "https://pokeapi.co/api/v2";

interface SpeciesListItem {
  name: string;
  url: string;
}

interface PokemonData {
  id: number;
  name: string;
  sprites: { front_default: string | null };
  types: { type: { name: string } }[];
}

interface SpeciesData {
  names: { name: string; language: { name: string } }[];
}

async function fetchPokemonPage(offset: number, limit: number) {
  const res = await fetch(
    `${POKE_API}/pokemon?offset=${offset}&limit=${limit}`,
    { next: { revalidate: 86400 } }
  );
  if (!res.ok) throw new Error("Error fetching pokemon list");
  return res.json() as Promise<{ count: number; results: SpeciesListItem[] }>;
}

async function fetchPokemonDetail(name: string): Promise<PokemonData | null> {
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

async function fetchSpeciesName(name: string): Promise<string | null> {
  try {
    const res = await fetch(`${POKE_API}/pokemon-species/${name}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    const data: SpeciesData = await res.json();
    const es = data.names.find((n) => n.language.name === "es");
    return es?.name ?? null;
  } catch {
    return null;
  }
}

interface PageProps {
  searchParams: Promise<{ offset?: string; q?: string; limit?: string }>;
}

export default async function PokemonListPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const offset = Math.max(0, parseInt(params.offset ?? "0", 10) || 0);
  const query = params.q?.toLowerCase().trim() ?? "";
  const rawLimit = parseInt(params.limit ?? String(DEFAULT_LIMIT), 10);
  const limit = VALID_LIMITS.includes(rawLimit) ? rawLimit : DEFAULT_LIMIT;

  const list = await fetchPokemonPage(offset, limit);

  // Filter by search query if provided
  const filtered = query
    ? list.results.filter((p) => p.name.includes(query))
    : list.results;

  // Fetch details for the current page's pokemon in parallel
  const details = await Promise.all(
    filtered.map(async (item) => {
      const [pokemon, nameEs] = await Promise.all([
        fetchPokemonDetail(item.name),
        fetchSpeciesName(item.name),
      ]);
      return { item, pokemon, nameEs };
    })
  );

  const validPokemon = details.filter((d) => d.pokemon !== null);

  return (
    <div>
      <PageHeader
        emoji="📋"
        title="Pokémon"
        description="Explora los 1.025 Pokémon. Filtra por nombre, tipo o generación."
      />

      <div className="container">
        {/* --- CLIENT SIDE demo --- */}
        <PokemonLiveSearch />

        {/* --- SERVER SIDE divider --- */}
        <div className={styles.serverDivider}>
          <span className={styles.badgeServer}>🖥️ Server Component</span>
          <span className={styles.serverLabel}>Lista completa renderizada en el servidor</span>
        </div>

        {/* Toolbar: search + limit selector */}
        <div className={styles.toolbar}>
          <div className={styles.searchWrap}>
            <Suspense>
              <SearchInput placeholder="Buscar Pokémon por nombre..." />
            </Suspense>
          </div>
          <Suspense>
            <LimitSelector currentLimit={limit} />
          </Suspense>
        </div>

        {/* Grid */}
        {validPokemon.length > 0 ? (
          <div className={styles.grid}>
            {validPokemon.map(({ pokemon, nameEs }) => {
              if (!pokemon) return null;
              const spriteUrl =
                pokemon.sprites.front_default ??
                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
              return (
                <PokemonCard
                  key={pokemon.id}
                  id={pokemon.id}
                  name={pokemon.name}
                  nameEs={nameEs ?? undefined}
                  types={pokemon.types}
                  spriteUrl={spriteUrl}
                />
              );
            })}
          </div>
        ) : (
          <p className={styles.empty}>
            No se encontraron Pokémon{query ? ` para "${query}"` : ""}.
          </p>
        )}

        {/* Pagination (only when not filtering) */}
        {!query && (
          <Pagination
            currentOffset={offset}
            limit={limit}
            total={list.count}
            basePath="/pokemon"
            extraParams={limit !== DEFAULT_LIMIT ? { limit: String(limit) } : undefined}
          />
        )}
      </div>
    </div>
  );
}
