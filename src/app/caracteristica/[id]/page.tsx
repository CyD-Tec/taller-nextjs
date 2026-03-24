import { notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/app/components/PageHeader";
import styles from "../page.module.css";

interface CharacteristicDetail {
  id: number;
  gene_modulo: number;
  highest_stat: { name: string; url: string };
  descriptions: { description: string; language: { name: string } }[];
}

const STAT_NAMES_ES: Record<string, string> = {
  hp: "PS",
  attack: "Ataque",
  defense: "Defensa",
  "special-attack": "Ataque Especial",
  "special-defense": "Defensa Especial",
  speed: "Velocidad",
};

const STAT_COLORS: Record<string, string> = {
  hp: "var(--stat-hp)",
  attack: "var(--stat-attack)",
  defense: "var(--stat-defense)",
  "special-attack": "var(--stat-spatk)",
  "special-defense": "var(--stat-spdef)",
  speed: "var(--stat-speed)",
};

const SHOWN_LANGS = ["es", "en", "ja"];

async function getCharacteristic(id: string): Promise<CharacteristicDetail | null> {
  const res = await fetch(`https://pokeapi.co/api/v2/characteristic/${id}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const char = await getCharacteristic(id);
  if (!char) return { title: "Característica no encontrada" };

  const statEs = STAT_NAMES_ES[char.highest_stat.name] ?? char.highest_stat.name;
  const descEs =
    char.descriptions.find((d) => d.language.name === "es")?.description ??
    char.descriptions.find((d) => d.language.name === "en")?.description ??
    "";
  return {
    title: `Característica #${char.id} — ${statEs} | Pokédex`,
    description: descEs,
  };
}

export default async function CaracteristicaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const char = await getCharacteristic(id);
  if (!char) notFound();

  const statName = char.highest_stat.name;
  const statEs = STAT_NAMES_ES[statName] ?? statName;
  const statColor = STAT_COLORS[statName] ?? "#999";

  const descEs =
    char.descriptions.find((d) => d.language.name === "es")?.description ??
    char.descriptions.find((d) => d.language.name === "en")?.description ??
    "Sin descripción";

  const shownDescriptions = char.descriptions.filter((d) =>
    SHOWN_LANGS.includes(d.language.name)
  );

  return (
    <>
      <PageHeader
        emoji="💡"
        title={`Característica #${char.id}`}
        description={descEs}
      />

      <main className="container">
        <Link href="/caracteristica" className={styles.backLink}>
          ← Todas las características
        </Link>

        <div
          className={styles.detailCard}
          style={{ "--stat-color": statColor } as React.CSSProperties}
        >
          <div className={styles.metaRow}>
            <span className={styles.metaBadge}>
              <span
                className={styles.metaBadgeColor}
                style={{ "--stat-dot-color": statColor } as React.CSSProperties}
              />
              Estadística: {statEs}
            </span>
            <span className={styles.metaBadge}>
              Gene módulo: {char.gene_modulo}
            </span>
          </div>

          <p className={styles.descriptionTitle}>Descripciones</p>
          <ul className={styles.langList}>
            {shownDescriptions.map((d) => (
              <li key={d.language.name} className={styles.langItem}>
                <span className={styles.langCode}>{d.language.name}</span>
                <span>{d.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
