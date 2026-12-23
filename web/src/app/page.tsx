import type { Metadata } from "next";
import AdSpace from "@/components/AdSpace";
import {
  FeaturedCard,
  NewsCard,
  SidebarLatest,
} from "@/components/NewsCards";
import Pagination from "@/components/Pagination";
import { SITE_URL } from "@/lib/categories";
import {
  getActiveAnuncios,
  getLatestNoticias,
  getNoticiasPaginated,
} from "@/lib/data";

export const revalidate = 60;

interface HomePageProps {
  searchParams: Promise<{ pagina?: string }>;
}

function parsePageParam(raw?: string): number {
  const num = Number.parseInt(raw || "1", 10);
  return Number.isFinite(num) && num >= 1 ? num : 1;
}

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const { pagina } = await searchParams;
  const page = parsePageParam(pagina);

  if (page <= 1) {
    return {
      alternates: {
        canonical: "/",
        types: {
          "application/rss+xml": `${SITE_URL}/rss.xml`,
        },
      },
    };
  }

  return {
    title: `Últimas Notícias de Mato Grosso — Página ${page}`,
    description: `Arquivo de notícias de Mato Grosso, Cuiabá, Rondonópolis e região — Página ${page} do portal Sobre o Povo.`,
    alternates: {
      canonical: `/?pagina=${page}`,
      types: {
        "application/rss+xml": `${SITE_URL}/rss.xml`,
      },
    },
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { pagina } = await searchParams;
  const requestedPage = parsePageParam(pagina);
  const PAGE_SIZE = 24;

  const [paginated, latestForSidebar, ads] = await Promise.all([
    getNoticiasPaginated(requestedPage, PAGE_SIZE),
    getLatestNoticias(6),
    getActiveAnuncios(),
  ]);

  const noticias = paginated.items;
  const isFirstPage = paginated.page === 1;

  const featured = isFirstPage
    ? noticias.find((n) => n.featured) || (noticias.length > 0 ? noticias[0] : null)
    : null;

  const remaining = featured
    ? noticias.filter((n) => n.id !== featured.id)
    : noticias;

  // Na página 1: 2 bullets não-redundantes no destaque e o restante no grid; nas demais, grid completo
  const bullets = isFirstPage && featured ? remaining.slice(0, 2) : [];
  const gridNoticias = isFirstPage && featured ? remaining.slice(2) : remaining;
  const latestSidebar = latestForSidebar.length > 0 ? latestForSidebar : noticias.slice(0, 6);

  return (
    <>
      <h1 className="sr-only-seo">
        {isFirstPage
          ? "Sobre o Povo Mato Grosso — Últimas notícias de Cuiabá, Rondonópolis e região"
          : `Sobre o Povo Mato Grosso — Arquivo de Notícias (Página ${paginated.page})`}
      </h1>

      {/* Mega Banner Topo (970x250 desktop / 320x100 mobile) */}
      <AdSpace slot="megaTopo" ads={ads.megaTopo} />

      {!isFirstPage && (
        <div className="filter-info-bar">
          <p className="filter-title" style={{ fontSize: "1.05rem", margin: 0 }}>
            Todas as Notícias — <span>Página {paginated.page} de {paginated.totalPages}</span>
          </p>
        </div>
      )}

      <div className="home-layout fade-in">
        {/* Coluna Principal */}
        <div className="main-feed-column">
          {noticias.length === 0 ? (
            <div className="error-state">
              <h2 className="error-title">
                {isFirstPage
                  ? "Portal em Atualização Editorial"
                  : "Nenhuma notícia nesta página"}
              </h2>
              <p className="error-message">
                {isFirstPage
                  ? "Nossa redação está preparando as novas reportagens de hoje para Mato Grosso e o Brasil. Volte em instantes!"
                  : "Você chegou ao fim do arquivo de notícias disponíveis."}
              </p>
            </div>
          ) : (
            <>
              {featured && (
                <>
                  <FeaturedCard featured={featured} bullets={bullets} />
                  {/* Full Banner Intermediário (728x90) */}
                  <AdSpace slot="intermediario" ads={ads.intermediario} />
                </>
              )}

              {gridNoticias.length > 0 && (
                <div className="news-feed-grid">
                  {gridNoticias.map((noticia) => (
                    <NewsCard key={noticia.id} noticia={noticia} />
                  ))}
                </div>
              )}

              <Pagination
                currentPage={paginated.page}
                totalPages={paginated.totalPages}
                basePath="/"
              />
            </>
          )}
        </div>

        {/* Coluna Lateral: Publicidade ACIMA da coluna de notícias recentes */}
        <aside className="sidebar">
          <AdSpace slot="quadradoLateral" ads={ads.quadradoLateral} />
          <SidebarLatest noticias={latestSidebar} />
          <AdSpace slot="arranhaceu" ads={ads.arranhaceu} />
        </aside>
      </div>
    </>
  );
}
