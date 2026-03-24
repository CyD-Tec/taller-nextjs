import Link from "next/link";
import styles from "./page.module.css";

const sections = [
  {
    href: "/pokemon",
    emoji: "📋",
    title: "Pokémon por especie",
    description: "Explora los 1025 Pokémon. Filtra por name, tipo o generación.",
    color: "#6890f0",
  },
  {
    href: "/tipo",
    emoji: "🔥",
    title: "Por tipo",
    description: "Descubre qué Pokémon pertenecen a cada uno de los 18 tipos.",
    color: "#f08030",
  },
  {
    href: "/generacion",
    emoji: "🏆",
    title: "Por generación",
    description: "Explora los Pokémon de cada generación, desde Kanto hasta Paldea.",
    color: "#78c850",
  },
  {
    href: "/egg-group",
    emoji: "🥚",
    title: "Grupos Huevo",
    description: "Conoce los grupos de cria para la reproducción de Pokémon.",
    color: "#f85888",
  },
  {
    href: "/genero",
    emoji: "♂️",
    title: "Género",
    description: "Filtra Pokémon por macho, hembra o asexuados.",
    color: "#a890f0",
  },
  {
    href: "/caracteristica",
    emoji: "⭐",
    title: "Características",
    description: "Explora las 30 características por su estadística más alta.",
    color: "#f8d030",
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBall} aria-hidden="true" />
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Pok<span className={styles.heroAccent}>é</span>dex
          </h1>
          <p className={styles.heroSubtitle}>
            Explora los 1.025 Pokémon — por especie, tipo, grupo huevo, género y característica.
          </p>
          <Link href="/pokemon" className={styles.heroCta}>
            Ver todos los Pokémon
          </Link>
        </div>
      </section>

      {/* Sections grid */}
      <section className={styles.sectionsWrap}>
        <div className="container">
          <h2 className={styles.sectionsTitle}>Explorar por categoría</h2>
          <div className={styles.sectionsGrid}>
            {sections.map((s) => (
              <Link key={s.href} href={s.href} className={styles.card} style={{ "--card-color": s.color } as React.CSSProperties}>
                <span className={styles.cardEmoji} aria-hidden="true">{s.emoji}</span>
                <h3 className={styles.cardTitle}>{s.title}</h3>
                <p className={styles.cardDescription}>{s.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
