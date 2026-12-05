# Sobre o Povo — Portal em Next.js (SSR / ISR)

Nova versão do portal **Sobre o Povo** (`https://sobreopovo.com.br`) construída com **Next.js (App Router + TypeScript)**, arquitetada para máxima indexação no **Google Search, Google News e Google Discover**.

## Principais Melhorias de SEO e Arquitetura

- **Zero Hash Routing (`#/`):** Todas as rotas são URLs limpas renderizadas no servidor (`/` , `/categoria/[slug]`, `/noticia/[slug]`, `/quem-somos`, `/fale-conosco`, `/politica-de-privacidade`, `/termos-de-uso`).
- **SSR + ISR (`revalidate = 60` + Revalidação sob Demanda):** HTML semântico entregue pronto na primeira resposta para o Googlebot, com atualização instantânea via `/api/revalidate`.
- **Google News Sitemap (`/news-sitemap.xml`):** Lista automaticamente as matérias publicadas nas últimas 48h com namespace oficial `xmlns:news`.
- **Sitemap Geral Dinâmico (`/sitemap.xml`) e `/robots.txt`:** Gerados em tempo real direto do Supabase.
- **Structured Data (JSON-LD):** `NewsMediaOrganization`, `WebSite` (`SearchAction`), `NewsArticle` e `BreadcrumbList` entregues no HTML do servidor.
- **Google Discover Ready:** Meta diretiva `max-image-preview:large`, fontes otimizadas sem bloqueio via `next/font/google` e reserva de altura nos slots de publicidade (zero CLS).
- **Corte de Data Configurável (`NEWS_START_DATE`):** Exibe e indexa apenas matérias publicadas a partir da data configurada, mantendo o histórico antigo preservado no banco como backup.

## Como Executar Localmente

```bash
npm install
npm run dev
```

Para compilar e testar a versão de produção:

```bash
npm run build
npm run start
```
