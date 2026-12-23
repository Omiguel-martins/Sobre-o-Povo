import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { MT_CITY_HUBS } from "@/lib/cities";
import {
  CHIEF_EDITOR,
  EDITORIAL_EMAIL,
  HEADQUARTERS_LABEL,
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
} from "@/lib/authors";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="main-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo-text">
              <span style={{ fontSize: "1.25rem" }}>SOBRE</span>
              <span style={{ color: "var(--color-accent-orange)" }}>O POVO</span>
            </div>
            <p className="footer-description">
              Um portal independente sediado em {HEADQUARTERS_LABEL}, dedicado a
              cobrir os principais fatos de Mato Grosso e do país sob o ponto de
              vista do cidadão.
            </p>
            <p
              className="footer-description"
              style={{ marginTop: "0.75rem", fontSize: "0.85rem" }}
            >
              Redação:{" "}
              <a
                href={`mailto:${EDITORIAL_EMAIL}`}
                style={{ color: "var(--color-accent-orange)" }}
              >
                {EDITORIAL_EMAIL}
              </a>{" "}
              &bull;{" "}
              <a
                href={OFFICIAL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--color-accent-orange)" }}
              >
                Instagram {OFFICIAL_INSTAGRAM_HANDLE}
              </a>
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Editorias</h4>
            <ul className="footer-links">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categoria/${cat.slug}`}
                    id={`foot-link-${cat.slug}`}
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Cidades de MT</h4>
            <ul className="footer-links">
              {MT_CITY_HUBS.slice(0, 8).map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/cidade/${city.slug}`}
                    id={`foot-city-${city.slug}`}
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Institucional</h4>
            <ul className="footer-links">
              <li>
                <Link href="/quem-somos" id="foot-link-about">
                  Quem Somos e Expediente
                </Link>
              </li>
              <li>
                <Link
                  href={`/autor/${CHIEF_EDITOR.slug}`}
                  id="foot-link-editor"
                >
                  Editor-chefe: {CHIEF_EDITOR.name}
                </Link>
              </li>
              <li>
                <Link href="/politica-editorial" id="foot-link-editorial">
                  Política Editorial e Correções
                </Link>
              </li>
              <li>
                <Link href="/fale-conosco" id="foot-link-contact">
                  Fale Conosco e Anuncie
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidade" id="foot-link-privacy">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos-de-uso" id="foot-link-terms">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <a href="/rss.xml" id="foot-link-rss">
                  Feed RSS
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {year} Sobre o Povo ({HEADQUARTERS_LABEL}). Todos os direitos
            reservados. Feito com orgulho pelo povo.
          </p>
        </div>
      </div>
    </footer>
  );
}
