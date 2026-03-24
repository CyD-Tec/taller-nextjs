import Link from "next/link";
import TypeBadge from "../../components/TypeBadge";
import StatBar from "../../components/StatBar";
import styles from "./page.module.css";

const POKE_API = "https://pokeapi.co/api/v2";

interface PokemonData {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
    other: {
      "official-artwork": { front_default: string | null };
    };
  };
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  abilities: { ability: { name: string }; is_hidden: boolean }[];
}

interface SpeciesData {
  id: number;
  name: string;
  names: { name: string; language: { name: string } }[];
  flavor_text_entries: {
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }[];
  genera: { genus: string; language: { name: string } }[];
  egg_groups: { name: string }[];
  gender_rate: number;
  is_legendary: boolean;
  is_mythical: boolean;
  evolves_from_species: { name: string } | null;
  generation: { name: string };
}

async function fetchPokemon(name: string): Promise<PokemonData | null> {
  const res = await fetch(`${POKE_API}/pokemon/${name}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json();
}

async function fetchSpecies(name: string): Promise<SpeciesData | null> {
  const res = await fetch(`${POKE_API}/pokemon-species/${name}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json();
}

const EGG_GROUP_NAMES_ES: Record<string, string> = {
  monster: "Monstruo", water1: "Agua 1", water2: "Agua 2", water3: "Agua 3",
  bug: "Bicho", flying: "Volador", field: "Campo", fairy: "Hada",
  grass: "Planta", "human-like": "Humanoide", mineral: "Mineral",
  amorphous: "Amorfo", ditto: "Ditto", dragon: "Dragón", undiscovered: "Sin descubrir",
};

const GEN_NAMES_ES: Record<string, string> = {
  "generation-i": "I (Kanto)", "generation-ii": "II (Johto)",
  "generation-iii": "III (Hoenn)", "generation-iv": "IV (Sinnoh)",
  "generation-v": "V (Unova)", "generation-vi": "VI (Kalos)",
  "generation-vii": "VII (Alola)", "generation-viii": "VIII (Galar)",
  "generation-ix": "IX (Paldea)",
};

function genderLabel(genderRate: number): string {
  if (genderRate === -1) return "⚲ Asexuado";
  if (genderRate === 0) return "♂ 100% Macho";
  if (genderRate === 8) return "♀ 100% Hembra";
  const femaleChance = (genderRate / 8) * 100;
  return `♂ ${100 - femaleChance}% / ♀ ${femaleChance}%`;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");
}

interface Props {
  params: Promise<{ name: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  const species = await fetchSpecies(name);
  const nameEs = species?.names.find((n) => n.language.name === "es")?.name ?? capitalize(name);
  return {
    title: `${nameEs} — Pokédex`,
    description: species?.flavor_text_entries
      .find((f) => f.language.name === "es")
      ?.flavor_text.replace(/\n|\f/g, " "),
  };
}

export default async function PokemonDetailPage({ params }: Props) {
  const { name } = await params;

  const [pokemon, species] = await Promise.all([
    fetchPokemon(name),
    fetchSpecies(name),
  ]);

  if (!pokemon || !species) {
    return (
      <div className="container" style={{ paddingTop: "var(--space-12)", textAlign: "center" }}>
        <h1>Pokémon no encontrado</h1>
        <Link href="/pokemon">← Volver al listado</Link>
      </div>
    );
  }

  const nameEs = species.names.find((n) => n.language.name === "es")?.name ?? capitalize(name);
  const genus = species.genera.find((g) => g.language.name === "es")?.genus;
  const flavorText = species.flavor_text_entries
    .find((f) => f.language.name === "es")
    ?.flavor_text.replace(/\n|\f/g, " ");

  const artwork =
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.front_default ??
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;

  const primaryType = pokemon.types[0]?.type.name ?? "normal";

  return (
    <div>
      {/* Back */}
      <div className="container" style={{ paddingTop: "var(--space-4)" }}>
        <Link href="/pokemon" className={styles.backLink}>← Todos los Pokémon</Link>
      </div>

      {/* Hero section */}
      <div
        className={styles.hero}
        style={{ "--type-color": `var(--type-${primaryType})` } as React.CSSProperties}
      >
        <div className="container">
          <div className={styles.heroContent}>
            {/* Artwork */}
            <div className={styles.artworkWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={artwork}
                alt={nameEs}
                width={220}
                height={220}
                className={styles.artwork}
                priority-fetch="high"
              />
            </div>

            {/* Info */}
            <div className={styles.heroInfo}>
              <span className={styles.number}>#{String(pokemon.id).padStart(4, "0")}</span>
              <h1 className={styles.pokeName}>{nameEs}</h1>
              {genus && <p className={styles.genus}>{genus}</p>}

              <div className={styles.typesRow}>
                {pokemon.types.map((t) => (
                  <TypeBadge key={t.type.name} typeName={t.type.name} size="md" />
                ))}
              </div>

              {(species.is_legendary || species.is_mythical) && (
                <span className={styles.badge}>
                  {species.is_mythical ? "✨ Mítico" : "⭐ Legendario"}
                </span>
              )}

              {flavorText && (
                <p className={styles.flavorText}>&ldquo;{flavorText}&rdquo;</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="container">
        <div className={styles.detailsGrid}>
          {/* Stats */}
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Estadísticas base</h2>
            <div className={styles.stats}>
              {pokemon.stats.map((s) => (
                <StatBar key={s.stat.name} statName={s.stat.name} value={s.base_stat} />
              ))}
            </div>
          </section>

          {/* Profile */}
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Perfil</h2>
            <dl className={styles.profile}>
              <div className={styles.profileRow}>
                <dt>Altura</dt>
                <dd>{(pokemon.height / 10).toFixed(1)} m</dd>
              </div>
              <div className={styles.profileRow}>
                <dt>Peso</dt>
                <dd>{(pokemon.weight / 10).toFixed(1)} kg</dd>
              </div>
              <div className={styles.profileRow}>
                <dt>Generación</dt>
                <dd>{GEN_NAMES_ES[species.generation.name] ?? species.generation.name}</dd>
              </div>
              <div className={styles.profileRow}>
                <dt>Grupo huevo</dt>
                <dd>
                  {species.egg_groups
                    .map((g) => EGG_GROUP_NAMES_ES[g.name] ?? capitalize(g.name))
                    .join(", ")}
                </dd>
              </div>
              <div className={styles.profileRow}>
                <dt>Género</dt>
                <dd>{genderLabel(species.gender_rate)}</dd>
              </div>
              {species.evolves_from_species && (
                <div className={styles.profileRow}>
                  <dt>Evoluciona de</dt>
                  <dd>
                    <Link
                      href={`/pokemon/${species.evolves_from_species.name}`}
                      className={styles.evoLink}
                    >
                      {capitalize(species.evolves_from_species.name)}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>

            {/* Abilities */}
            <h3 className={styles.subTitle}>Habilidades</h3>
            <ul className={styles.abilityList}>
              {pokemon.abilities.map((a) => (
                <li key={a.ability.name} className={styles.ability}>
                  {capitalize(a.ability.name)}
                  {a.is_hidden && <span className={styles.hiddenTag}>Oculta</span>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
