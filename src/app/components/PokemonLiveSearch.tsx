"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import styles from "./PokemonLiveSearch.module.css";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PokemonResult {
  id: number;
  name: string;
  sprites: { front_default: string | null };
  types: { type: { name: string } }[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TYPE_NAMES_ES: Record<string, string> = {
  normal: "Normal", fire: "Fuego", water: "Agua", electric: "Eléctrico",
  grass: "Planta", ice: "Hielo", fighting: "Lucha", poison: "Veneno",
  ground: "Tierra", flying: "Volador", psychic: "Psíquico", bug: "Bicho",
  rock: "Roca", ghost: "Fantasma", dragon: "Dragón", dark: "Siniestro",
  steel: "Acero", fairy: "Hada",
};

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PokemonLiveSearch() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<PokemonResult | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "found" | "notfound" | "error">("idle");
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Cancel any pending timer + in-flight request
    if (timerRef.current) clearTimeout(timerRef.current);
    if (abortRef.current) abortRef.current.abort();

    const trimmed = query.trim().toLowerCase();

    if (trimmed.length < 2) {
      setResult(null);
      setStatus("idle");
      return;
    }

    // Debounce 450ms before firing the request
    timerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus("loading");
      setResult(null);

      try {
        const res = await fetch(
          `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          setStatus("notfound");
          return;
        }

        const data: PokemonResult = await res.json();
        setResult(data);
        setStatus("found");
      } catch (err) {
        if ((err as Error).name === "AbortError") return; // ignore cancelled requests
        setStatus("error");
      }
    }, 450);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [query]);

  return (
    <section className={styles.section}>
      {/* Label */}
      <div className={styles.badgeRow}>
        <span className={styles.badgeClient}>⚡ Client Component</span>
        <code className={styles.directive}>&quot;use client&quot;</code>
      </div>

      <h2 className={styles.title}>Búsqueda en tiempo real</h2>
      <p className={styles.subtitle}>
        Componente renderizado en el <strong>navegador</strong>.
        Usa <code>useState</code> + <code>useEffect</code> para buscar en la API
        directamente desde el cliente, con debounce y cancelación con{" "}
        <code>AbortController</code>.
      </p>

      {/* Input */}
      <div className={styles.inputWrap}>
        <span className={styles.inputIcon} aria-hidden="true">🔍</span>
        <input
          type="search"
          className={styles.input}
          placeholder="Escribe un nombre exacto (ej: pikachu, bulbasaur…)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar Pokémon en tiempo real"
          autoComplete="off"
        />
        {status === "loading" && (
          <span className={styles.spinner} aria-label="Cargando…" />
        )}
      </div>

      {/* States */}
      <div className={styles.result} aria-live="polite">
        {status === "idle" && query.length > 0 && query.trim().length < 2 && (
          <p className={styles.hint}>Escribe al menos 2 caracteres…</p>
        )}

        {status === "notfound" && (
          <p className={styles.notfound}>
            No se encontró <strong>&quot;{query.trim()}&quot;</strong>. Prueba con el nombre exacto en inglés.
          </p>
        )}

        {status === "error" && (
          <p className={styles.error}>Error al conectar con la API. Comprueba tu conexión.</p>
        )}

        {status === "found" && result && (
          <Link href={`/pokemon/${result.name}`} className={styles.card}>
            <img
              src={
                result.sprites.front_default ??
                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${result.id}.png`
              }
              alt={capitalize(result.name)}
              width={96}
              height={96}
              className={styles.sprite}
            />
            <div className={styles.info}>
              <span className={styles.number}>#{String(result.id).padStart(4, "0")}</span>
              <strong className={styles.name}>{capitalize(result.name)}</strong>
              <div className={styles.types}>
                {result.types.map((t) => (
                  <span
                    key={t.type.name}
                    className={styles.typeBadge}
                    style={{ "--type-color": `var(--type-${t.type.name})` } as React.CSSProperties}
                  >
                    {TYPE_NAMES_ES[t.type.name] ?? capitalize(t.type.name)}
                  </span>
                ))}
              </div>
            </div>
            <span className={styles.arrow}>→</span>
          </Link>
        )}
      </div>

      {/* Key differences callout */}
      <details className={styles.details}>
        <summary className={styles.summary}>¿Qué diferencia hay con el Server Component?</summary>
        <div className={styles.comparisonGrid}>
          <div className={styles.comparisonCol}>
            <p className={styles.comparisonHeader}>⚡ Client Component (este)</p>
            <ul className={styles.comparisonList}>
              <li>Se ejecuta en el <strong>navegador</strong></li>
              <li>Puede usar <code>useState</code>, <code>useEffect</code>, eventos</li>
              <li>Fetch en tiempo real → UX reactiva</li>
              <li>Aumenta el bundle JS enviado al cliente</li>
              <li>Sin SEO para el contenido dinámico</li>
              <li>Muestra estados de carga explícitos</li>
            </ul>
          </div>
          <div className={styles.comparisonCol}>
            <p className={styles.comparisonHeader}>🖥️ Server Component (lista de abajo)</p>
            <ul className={styles.comparisonList}>
              <li>Se ejecuta en el <strong>servidor</strong></li>
              <li>No puede usar estado ni efectos</li>
              <li>Fetch ocurre antes de enviar HTML al cliente</li>
              <li>Cero JS añadido al bundle del cliente</li>
              <li>Contenido indexable por buscadores</li>
              <li>Carga inicial más lenta si hay muchos datos</li>
            </ul>
          </div>
        </div>
      </details>
    </section>
  );
}
