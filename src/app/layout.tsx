import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "Pokédex Online",
  description: "Explora los Pokémon por especie, tipo, grupo huevo, género y característica usando la PokéAPI.",
};

const navLinks = [
  { href: "/pokemon", label: "Pokémon" },
  { href: "/tipo", label: "Tipos" },
  { href: "/generacion", label: "Generaciones" },
  { href: "/egg-group", label: "Grupos Huevo" },
  { href: "/genero", label: "Género" },
  { href: "/caracteristica", label: "Características" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link href="/" className={styles.logo}>
              <span className={styles.logoBall} aria-hidden="true">●</span>
              <span className={styles.logoText}>Pokédex</span>
            </Link>
            <nav className={styles.nav} aria-label="Navegación principal">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className={styles.navLink}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className={styles.footer}>
          <p>Datos de <a href="https://pokeapi.co" target="_blank" rel="noopener noreferrer" className={styles.footerLink}>PokeAPI</a> &mdash; Pokémon &copy; Nintendo / Game Freak</p>
        </footer>
      </body>
    </html>
  );
}
