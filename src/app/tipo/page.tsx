import Link from "next/link";
import PageHeader from "@/app/components/PageHeader";
import styles from "./page.module.css";

interface TypeListItem {
  name: string;
  url: string;
}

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

export const metadata = {
  title: "Tipos | Pokédex",
  description: "Explora los Pokémon por tipo",
};

export default async function TipoPage() {
  const res = await fetch("https://pokeapi.co/api/v2/type?limit=20", {
    next: { revalidate: 86400 },
  });
  const data: { results: TypeListItem[] } = await res.json();

  // Filter out shadow/unknown types
  const types = data.results.filter((t) => TYPE_NAMES_ES[t.name]);

  return (
    <>
      <PageHeader
        emoji="⚡"
        title="Tipos"
        description="Descubre los Pokémon según su tipo y sus relaciones de daño"
      />

      <main className="container">
        <div className={styles.typesGrid}>
          {types.map((type) => (
            <Link
              key={type.name}
              href={`/tipo/${type.name}`}
              className={styles.typeCard}
              style={{ "--type-color": `var(--type-${type.name})` } as React.CSSProperties}
            >
              <span className={styles.typeName}>
                {TYPE_NAMES_ES[type.name] ?? type.name}
              </span>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
