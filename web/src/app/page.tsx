import AdSpace from "@/components/AdSpace";
import {
  FeaturedCard,
  NewsCard,
  SidebarLatest,
} from "@/components/NewsCards";
import { getActiveAnuncios, getLatestNoticias } from "@/lib/data";

export const revalidate = 60;

export default async function HomePage() {
  const [noticias, ads] = await Promise.all([
    getLatestNoticias(30),
    getActiveAnuncios(),
  ]);

  const featured =
    noticias.find((n) => n.featured) || (noticias.length > 0 ? noticias[0] : null);

  const remaining = featured
    ? noticias.filter((n) => n.id !== featured.id)
    : [];

  // Bullets não-redundantes das 2 matérias seguintes; o restante vai para o grid
  const bullets = remaining.slice(0, 2);
  const gridNoticias = remaining.slice(2);
  const latestSidebar = noticias.slice(0, 6);

  return (
    <>
      <h1 className="sr-only-seo">
        Sobre o Povo Mato Grosso — Últimas notícias de Cuiabá, Rondonópolis e
        região
      </h1>

      {/* Mega Banner Topo (970x250 desktop / 320x100 mobile) */}
      <AdSpace slot="megaTopo" ads={ads.megaTopo} />

      <div className="home-layout fade-in">
        {/* Coluna Principal */}
        <div className="main-feed-column">
          {!featured ? (
            <div className="error-state">
              <h2 className="error-title">Portal em Atualização Editorial</h2>
              <p className="error-message">
                Nossa redação está preparando as novas reportagens de hoje para
                Mato Grosso e o Brasil. Volte em instantes!
              </p>
            </div>
          ) : (
            <>
              <FeaturedCard featured={featured} bullets={bullets} />

              {/* Full Banner Intermediário (728x90) */}
              <AdSpace slot="intermediario" ads={ads.intermediario} />

              {gridNoticias.length > 0 && (
                <div className="news-feed-grid">
                  {gridNoticias.map((noticia) => (
                    <NewsCard key={noticia.id} noticia={noticia} />
                  ))}
                </div>
              )}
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
