import type { Metadata } from "next";
import Link from "next/link";
import { NewsCard } from "@/components/NewsCards";
import { searchNoticias } from "@/lib/data";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  const term = (q || "").trim();
  return {
    title: term ? `Busca por "${term}"` : "Pesquisar Notícias",
    description: "Pesquise reportagens e notícias no portal Sobre o Povo.",
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const term = (q || "").trim();
  const results = term ? await searchNoticias(term) : [];

  return (
    <section className="search-results-container fade-in">
      <div className="filter-info-bar">
        <h1 className="filter-title" style={{ fontSize: "1.15rem", margin: 0 }}>
          {term ? (
            <>
              Busca por: <span>&ldquo;{term}&rdquo;</span>
            </>
          ) : (
            "Digite um termo no campo de busca acima"
          )}
        </h1>
        <Link href="/" className="clear-filter-btn">
          Limpar Busca
        </Link>
      </div>

      {!term ? (
        <div className="error-state">
          <h2 className="error-title">Pesquise no Sobre o Povo</h2>
          <p className="error-message">
            Use a barra de busca no topo para localizar matérias sobre cidades,
            política, economia e cultura de Mato Grosso.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="error-state">
          <h2 className="error-title">Nenhum Resultado Encontrado</h2>
          <p className="error-message">
            Não encontramos matérias que correspondam ao termo &ldquo;{term}
            &rdquo;. Tente buscar por palavras mais genéricas.
          </p>
        </div>
      ) : (
        <>
          <h2 className="widget-title" style={{ marginBottom: "1.5rem" }}>
            Foram encontrados {results.length} resultado(s)
          </h2>
          <div className="news-feed-grid">
            {results.map((noticia) => (
              <NewsCard key={noticia.id} noticia={noticia} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
