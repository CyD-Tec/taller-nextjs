import { notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/app/components/PageHeader";
import PokemonCard from "@/app/components/PokemonCard";
import TypeBadge from "@/app/components/TypeBadge";
import styles from "../page.module.css";

interface PokemonType {
  id: number;
  name: string;
  names: { name: string; language: { name: string } }[];
  pokemon: { pokemon: { name: string; url: string } }[];
  damage_relations: {
    double_damage_to: { name: string }[];
    double_damage_from: { name: string }[];
    half_damage_to: { name: string }[];
    half_damage_from: { name: string }[];
    no_damage_to: { name: string }[];
    no_damage_from: { name: string }[];
  };
}

interface PokemonDetail {
  id: number;
  name: string;
  types: { type: { name: string } }[];
}

const LIMIT = 48;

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
};

async function getType(name: string): Promise<PokemonType | null> {
  const res = await fetch(`https://pokeapi.co/api/v2/type/${name}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json();
}

function extractId(url: string): number {
  return parseInt(url.split("/").filter(Boolean).pop()!);
}

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const type = await getType(name);
  if (!type) return { title: "Tipo no encontrado" };
  const nameEs = TYPE_NAMES_ES[type.name] ?? type.name;
  return {
    title: `Tipo ${nameEs} | Pokédex`,
    description: `Pokémon de tipo ${nameEs} y sus relaciones de daño`,
  };
}

export default async function TipoDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const type = await getType(name);
  if (!type || !TYPE_NAMES_ES[type.name]) notFound();

  const typeNameEs = TYPE_NAMES_ES[type.name];
  const total = type.pokemon.length;
  const slice = type.pokemon.slice(0, LIMIT);

  const pokemonDetails = await Promise.all(
    slice.map(async ({ pokemon }) => {
      const res = await fetch(pokemon.url, { next: { revalidate: 86400 } });
      return res.ok ? (res.json() as Promise<PokemonDetail>) : null;
    })
  );
  const validPokemon = pokemonDetails.filter(Boolean) as PokemonDetail[];

  const dr = type.damage_relations;

  return (
    <>
      <PageHeader
        title={`Tipo ${typeNameEs}`}
        description={`${total} Pokémon de tipo ${typeNameEs}`}
        style={{ "--type-color": `var(--type-${name})` } as React.CSSProperties}
      />

      <main className="container">
        <Link href="/tipo" className={styles.backLink}>
          ← Todos los tipos
        </Link>

        <div className={styles.detailContent}>
          {/* Damage relations */}
          <div className={styles.relationsCard}>
            <h2 className={styles.relationsTitle}>Relaciones de daño</h2>
            <div className={styles.relationsGrid}>
              <div className={styles.relationGroup}>
                <p className={styles.relationLabel}>Ataca ×2</p>
                <div className={styles.relationBadges}>
                  {dr.double_damage_to.length > 0 ? (
                    dr.double_damage_to.map((t) => <TypeBadge key={t.name} typeName={t.name} size="sm" />)
                  ) : (
                    <span className={styles.emptyRelation}>Ninguno</span>
                  )}
                </div>
              </div>
              <div className={styles.relationGroup}>
                <p className={styles.relationLabel}>Recibe ×2</p>
                <div className={styles.relationBadges}>
                  {dr.double_damage_from.length > 0 ? (
                    dr.double_damage_from.map((t) => <TypeBadge key={t.name} typeName={t.name} size="sm" />)
                  ) : (
                    <span className={styles.emptyRelation}>Ninguno</span>
                  )}
                </div>
              </div>
              <div className={styles.relationGroup}>
                <p className={styles.relationLabel}>Ataca ×½</p>
                <div className={styles.relationBadges}>
                  {dr.half_damage_to.length > 0 ? (
                    dr.half_damage_to.map((t) => <TypeBadge key={t.name} typeName={t.name} size="sm" />)
                  ) : (
                    <span className={styles.emptyRelation}>Ninguno</span>
                  )}
                </div>
              </div>
              <div className={styles.relationGroup}>
                <p className={styles.relationLabel}>Recibe ×½</p>
                <div className={styles.relationBadges}>
                  {dr.half_damage_from.length > 0 ? (
                    dr.half_damage_from.map((t) => <TypeBadge key={t.name} typeName={t.name} size="sm" />)
                  ) : (
                    <span className={styles.emptyRelation}>Ninguno</span>
                  )}
                </div>
              </div>
              {dr.no_damage_to.length > 0 && (
                <div className={styles.relationGroup}>
                  <p className={styles.relationLabel}>No afecta a</p>
                  <div className={styles.relationBadges}>
                    {dr.no_damage_to.map((t) => <TypeBadge key={t.name} typeName={t.name} size="sm" />)}
                  </div>
                </div>
              )}
              {dr.no_damage_from.length > 0 && (
                <div className={styles.relationGroup}>
                  <p className={styles.relationLabel}>Inmune a</p>
                  <div className={styles.relationBadges}>
                    {dr.no_damage_from.map((t) => <TypeBadge key={t.name} typeName={t.name} size="sm" />)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pokemon list */}
          <div>
            <h2 className={styles.sectionTitle}>Pokémon de tipo {typeNameEs}</h2>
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
