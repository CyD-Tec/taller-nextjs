import Link from "next/link";
import PageHeader from "../components/PageHeader";
import styles from "./page.module.css";

const GENDER_INFO = [
  {
    name: "male",
    href: "/genero/male",
    label: "Macho",
    symbol: "♂",
    description: "Pokémon que son exclusivamente machos.",
    color: "#6890f0",
  },
  {
    name: "female",
    href: "/genero/female",
    label: "Hembra",
    symbol: "♀",
    description: "Pokémon que son exclusivamente hembras.",
    color: "#f85888",
  },
  {
    name: "genderless",
    href: "/genero/genderless",
    label: "Asexuados",
    symbol: "⚲",
    description: "Pokémon sin género definido.",
    color: "#a8a878",
  },
];

export default function GeneroListPage() {
  return (
    <div>
      <PageHeader
        emoji="⚥"
        title="Género"
        description="Pokémon clasificados por su género: macho, hembra o asexuados."
      />
      <div className="container">
        <div className={styles.grid}>
          {GENDER_INFO.map((g) => (
            <Link
              key={g.name}
              href={g.href}
              className={styles.card}
              style={{ "--card-color": g.color } as React.CSSProperties}
            >
              <span className={styles.symbol}>{g.symbol}</span>
              <h2 className={styles.cardName}>{g.label}</h2>
              <p className={styles.cardDesc}>{g.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
