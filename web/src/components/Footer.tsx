import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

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
              Um portal dedicado a cobrir os principais fatos de Mato Grosso e do
              país, sob o ponto de vista de quem de fato constrói a nossa nação
              todos os dias.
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
            <h4 className="footer-title">Institucional</h4>
            <ul className="footer-links">
              <li>
                <Link href="/quem-somos" id="foot-link-about">
                  Quem Somos
                </Link>
              </li>
              <li>
                <Link href="/fale-conosco" id="foot-link-contact">
                  Fale Conosco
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
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {year} Sobre o Povo. Todos os direitos reservados. Feito com
            orgulho pelo povo.
          </p>
        </div>
      </div>
    </footer>
  );
}
