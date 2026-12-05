"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";

function computeHeaderDateString(): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  let targetDate = new Date();

  try {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const mockDate =
        searchParams.get("mockDate") || localStorage.getItem("adminMockDate");
      if (mockDate) {
        const parts = mockDate.split("-");
        if (parts.length === 3) {
          if (parts[0].length === 4) {
            targetDate = new Date(
              parseInt(parts[0], 10),
              parseInt(parts[1], 10) - 1,
              parseInt(parts[2], 10)
            );
          } else if (parts[2].length === 4) {
            targetDate = new Date(
              parseInt(parts[2], 10),
              parseInt(parts[1], 10) - 1,
              parseInt(parts[0], 10)
            );
          }
        }
      }
    }
  } catch {
    // Fallback para data atual
  }

  const str = targetDate.toLocaleDateString("pt-BR", options);
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const [dateLabel, setDateLabel] = useState<string>("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [query, setQuery] = useState<string>("");

  useEffect(() => {
    setDateLabel(computeHeaderDateString());

    const currentAttr = document.documentElement.getAttribute("data-theme");
    if (currentAttr === "dark" || currentAttr === "light") {
      setTheme(currentAttr);
    } else {
      const saved = localStorage.getItem("theme");
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      const initial =
        saved === "dark" || (!saved && prefersDark) ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", initial);
      setTheme(initial);
    }
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/");
      return;
    }
    router.push(`/busca?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="main-header">
      <div className="container">
        <div className="header-top">
          {/* Data do Portal (Esquerda) */}
          <div className="header-date" id="current-date" suppressHydrationWarning>
            {dateLabel || "\u00A0"}
          </div>

          {/* Logotipo customizado (Centro) — usa div.logo-text para não duplicar h1 em páginas internas */}
          <Link href="/" className="logo-container" id="header-logo-link">
            <img
              src="/assets/logosemfundo.png"
              alt="Logotipo Sobre o Povo"
              className="logo-icon"
              width={48}
              height={48}
            />
            <div className="logo-text">
              <span>SOBRE</span>
              <span>O POVO</span>
            </div>
          </Link>

          {/* Controles: Busca compacta desktop + Alternador de tema (Direita) */}
          <div className="header-right">
            <form
              className="search-bar search-bar-compact"
              id="search-form-compact"
              action="/busca"
              method="GET"
              onSubmit={handleSearchSubmit}
            >
              <input
                type="text"
                name="q"
                className="search-input"
                id="search-input-compact"
                placeholder="Buscar..."
                aria-label="Buscar notícias"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                type="submit"
                className="search-button"
                id="search-submit-compact"
                aria-label="Pesquisar"
              >
                🔍
              </button>
            </form>
            <button
              type="button"
              className="theme-toggle-btn"
              id="theme-toggle"
              aria-label="Alternar tema visual"
              title={
                theme === "dark"
                  ? "Mudar para o Modo Claro"
                  : "Mudar para o Modo Escuro"
              }
              onClick={toggleTheme}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        {/* Barra de navegação por categorias (URLs limpas sem #, sem Vagas) */}
        <div className="header-nav-container">
          <nav
            className="header-nav"
            aria-label="Navegação por categorias de notícias"
          >
            <Link
              href="/"
              className={`nav-link ${pathname === "/" ? "active" : ""}`}
              id="nav-home"
            >
              Home
            </Link>
            {CATEGORIES.map((cat) => {
              const catHref = `/categoria/${cat.slug}`;
              const isActive = pathname === catHref;
              return (
                <Link
                  key={cat.slug}
                  href={catHref}
                  className={`nav-link ${isActive ? "active" : ""}`}
                  id={`nav-${cat.slug}`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Barra de busca centralizada no mobile abaixo das categorias */}
        <div className="header-search-container">
          <form
            className="search-bar"
            id="search-form"
            action="/busca"
            method="GET"
            onSubmit={handleSearchSubmit}
          >
            <input
              type="text"
              name="q"
              className="search-input"
              id="search-input"
              placeholder="Buscar notícias no portal..."
              aria-label="Buscar notícias"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="submit"
              className="search-button"
              id="search-submit"
              aria-label="Pesquisar"
            >
              🔍
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
