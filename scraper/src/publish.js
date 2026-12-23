import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import sharp from 'sharp';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY; // Service Key (não a anon key)
const STORAGE_BUCKET = 'imagens-noticias';
const DEFAULT_AUTHOR = 'Miguel Martins';
const MAX_COVER_WIDTH = 1400; // Preserva >= 1200px (Google Discover) reduzindo peso em bytes

// ─────────────────────────────────────────────
// Inicializa o cliente Supabase (Service Role)
// ─────────────────────────────────────────────
export function createSupabaseClient() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    throw new Error('SUPABASE_URL ou SUPABASE_SERVICE_KEY não definidos nas variáveis de ambiente.');
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
}

import { areNewsDuplicates } from './dedup.js';

// ─────────────────────────────────────────────
// Verifica se a notícia já existe no banco
// pelo slug, pela URL de origem ou por detecção
// de mesmo fato (últimas 72 horas)
// ─────────────────────────────────────────────
export async function isDuplicate(supabase, slug, sourceUrl, title, summary = '') {
  // 1. Checa por slug exato
  if (slug) {
    const { data: bySlug } = await supabase
      .from('noticias')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (bySlug) return true;
  }

  // 2. Checa por URL de origem na coluna dedicada source_url e legados
  if (sourceUrl) {
    const cleanUrl = sourceUrl.trim();
    const { data: bySourceCol } = await supabase
      .from('noticias')
      .select('id')
      .eq('source_url', cleanUrl)
      .maybeSingle();

    if (bySourceCol) return true;

    // Checa ocorrência em content (comentário HTML) ou credits legado
    const { data: byLegacy } = await supabase
      .from('noticias')
      .select('id')
      .or(`content.ilike.%${cleanUrl}%,credits.ilike.%${cleanUrl}%`)
      .maybeSingle();

    if (byLegacy) return true;
  }

  // 3. Checa detecção de mesmo fato nas últimas 72 horas (portais diferentes cobrindo a mesma pauta)
  if (title) {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const { data: recentNews } = await supabase
      .from('noticias')
      .select('id, title, summary, source_url')
      .gte('date', threeDaysAgo.toISOString())
      .order('date', { ascending: false });

    if (recentNews && recentNews.length > 0) {
      for (const recent of recentNews) {
        const check = areNewsDuplicates(
          { title, summary, sourceUrl },
          recent
        );
        if (check.isDuplicate) {
          console.log(`  ⚠️  Bloqueado por duplicidade de fato (${check.reason}) com matéria existente: "${recent.title}"`);
          return true;
        }
      }
    }
  }

  return false;
}

// ─────────────────────────────────────────────
// Otimiza a imagem baixada para WebP leve (Core Web Vitals / Discover)
// Mantém largura nativa até 1400px sem upscaling artificial.
// ─────────────────────────────────────────────
async function optimizeCoverBuffer(rawBuffer, originalContentType) {
  // Não reprocessa SVG ou GIF animado
  if (/svg|gif/i.test(originalContentType || '')) {
    const ext = /svg/i.test(originalContentType) ? 'svg' : 'gif';
    return { buffer: rawBuffer, contentType: originalContentType, extension: ext };
  }

  try {
    const optimized = await sharp(rawBuffer)
      .rotate()
      .resize({ width: MAX_COVER_WIDTH, withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();

    const savedPct = rawBuffer.length > 0
      ? Math.round((1 - optimized.length / rawBuffer.length) * 100)
      : 0;
    console.log(
      `  🗜️  Imagem otimizada para WebP: ${Math.round(rawBuffer.length / 1024)} KB → ${Math.round(optimized.length / 1024)} KB (${savedPct}% menor).`
    );

    return {
      buffer: optimized,
      contentType: 'image/webp',
      extension: 'webp',
    };
  } catch (optErr) {
    console.warn(`  ⚠️ Falha na compressão WebP (${optErr.message}). Enviando imagem original.`);
    const extension = (originalContentType || '').includes('png')
      ? 'png'
      : (originalContentType || '').includes('webp')
      ? 'webp'
      : 'jpg';
    return {
      buffer: rawBuffer,
      contentType: originalContentType || 'image/jpeg',
      extension,
    };
  }
}

// ─────────────────────────────────────────────
// Baixa a imagem, comprime para WebP e faz upload no Supabase Storage
// Retorna a URL pública no Supabase CDN ou null quando não há foto real
// (evita gravar logotipo como foto jornalística, diretriz do Google Discover).
// ─────────────────────────────────────────────
async function uploadCoverImage(supabase, imageUrl, slug) {
  if (!imageUrl || typeof imageUrl !== 'string') {
    console.log(`  📷 Sem imagem de capa na matéria: "${slug}". Publicando sem imagem (evita logotipo no Discover).`);
    return null;
  }

  const cleanUrl = imageUrl.trim();
  if (cleanUrl.toLowerCase() === 'none' || cleanUrl.toLowerCase() === 'null' || (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://'))) {
    console.log(`  📷 URL de imagem inválida descartada: "${cleanUrl}". Publicando sem imagem.`);
    return null;
  }

  try {
    console.log(`  📥 Baixando imagem de capa original: ${cleanUrl.slice(0, 80)}...`);
    const response = await axios.get(cleanUrl, {
      responseType: 'arraybuffer',
      timeout: 20000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
    });

    const rawContentType = response.headers['content-type'] || 'image/jpeg';
    const rawBuffer = Buffer.from(response.data);
    const { buffer, contentType, extension } = await optimizeCoverBuffer(rawBuffer, rawContentType);

    const fileName = `${slug}-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(fileName, buffer, {
        contentType,
        cacheControl: '31536000',
        upsert: false,
      });

    if (error) {
      console.error(`  ⚠️ Falha no upload para o Supabase Storage: ${error.message}. Mantendo URL de origem.`);
      return cleanUrl; // Fallback para a URL direta se for HTTP/HTTPS válida
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(fileName);

    console.log(`  ✅ Imagem otimizada re-hospedada com sucesso no Supabase CDN.`);
    return publicUrlData.publicUrl;
  } catch (err) {
    console.error(`  ⚠️ Não foi possível baixar a imagem original (${err.message}).`);
    return cleanUrl.startsWith('http') ? cleanUrl : null;
  }
}

// ─────────────────────────────────────────────
// Insere uma notícia no banco de dados
// ─────────────────────────────────────────────
async function insertArticle(supabase, article, publicImageUrl) {
  const finalImage = (publicImageUrl && publicImageUrl !== 'null' && publicImageUrl !== 'undefined')
    ? publicImageUrl
    : null;

  // Garante que o comentário invisível com a URL de origem esteja no final do conteúdo
  const cleanSourceUrl = article.sourceUrl ? article.sourceUrl.trim() : '';
  const finalContent = cleanSourceUrl
    ? `${article.content}\n<!-- source_url: ${cleanSourceUrl} -->`
    : article.content;

  const payload = {
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    category: article.category,
    author: DEFAULT_AUTHOR,
    image: finalImage,
    content: finalContent,
    featured: false,
    credits: article.credits,
    source_url: cleanSourceUrl || null,
    date: new Date().toISOString(),
  };

  const { error } = await supabase.from('noticias').insert(payload);

  if (error) {
    throw new Error(`Falha ao inserir no banco: ${error.message}`);
  }

  return payload;
}

// ─────────────────────────────────────────────
// Função principal de publicação
// ─────────────────────────────────────────────
export async function publishArticles(rewrittenArticles, dryRun = false) {
  console.log('\n🚀 MÓDULO DE PUBLICAÇÃO — Enviando para o Supabase...\n');

  if (dryRun) {
    console.log('  [DRY-RUN] Modo de teste: simulando publicação sem gravar no banco.\n');
    for (const article of rewrittenArticles) {
      console.log(`  📰 [SIMULADO] "${article.title}" | Categoria: ${article.category} | Slug: ${article.slug}`);
    }
    console.log(`\n  ✅ Dry-run concluído. ${rewrittenArticles.length} artigos seriam publicados.`);
    return { published: 0, skipped: 0, errors: 0, dryRun: true };
  }

  const supabase = createSupabaseClient();
  const stats = { published: 0, skipped: 0, errors: 0 };

  for (const article of rewrittenArticles) {
    console.log(`\n  📰 Processando: "${article.title.slice(0, 70)}..."`);

    try {
      // 1. Verificar duplicidade com o título e resumo reescritos
      const duplicate = await isDuplicate(supabase, article.slug, article.sourceUrl, article.title, article.summary);
      if (duplicate) {
        console.log(`  ⏭️  Já publicado. Pulando.`);
        stats.skipped++;
        continue;
      }

      // 2. Processar a imagem de capa original e enviar para o Supabase Storage
      const publicImageUrl = await uploadCoverImage(supabase, article.originalImageUrl, article.slug);

      // 3. Inserir no banco com garantia de imagem válida (ou fallback padrão do portal)
      await insertArticle(supabase, article, publicImageUrl);
      console.log(`  ✅ Publicado com sucesso! Slug: ${article.slug}`);
      stats.published++;

      // 4. Notifica o portal Next.js para revalidar cache ISR e Sitemap Google News na hora (se configurado)
      const revalidateSecret = process.env.REVALIDATE_SECRET;
      const siteUrl = (process.env.SITE_URL || 'https://www.sobreopovo.com.br').replace(/\/$/, '');
      if (revalidateSecret) {
        try {
          await axios.post(
            `${siteUrl}/api/revalidate`,
            { slug: article.slug, category: article.category },
            {
              headers: { 'x-revalidate-secret': revalidateSecret },
              timeout: 8000,
            }
          );
          console.log(`  🔄 Cache ISR e Google News Sitemap revalidados para: /noticia/${article.slug}`);
        } catch (revErr) {
          console.warn(`  ⚠️ Aviso: Revalidação sob demanda ignorada (${revErr.message}). O ISR atualizará automaticamente em até 60s.`);
        }
      }
    } catch (err) {
      console.error(`  ❌ Erro ao publicar "${article.title}": ${err.message}`);
      stats.errors++;
    }
  }

  console.log(`\n📊 Resultado da publicação:`);
  console.log(`   ✅ Publicados: ${stats.published}`);
  console.log(`   ⏭️  Duplicados ignorados: ${stats.skipped}`);
  console.log(`   ❌ Erros: ${stats.errors}`);

  return stats;
}
