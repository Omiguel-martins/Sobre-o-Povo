import { GoogleGenerativeAI } from '@google/generative-ai';
import slugify from 'slugify';

// Obtém a pool de chaves do Gemini (suporta múltiplas chaves separadas por vírgula)
const getApiKeyPool = () => {
  const raw = process.env.GEMINI_API_KEY;
  if (!raw) return [];
  return raw.split(',').map(k => k.trim()).filter(Boolean);
};

// Categorias suportadas pelo portal
export const VALID_CATEGORIES = ['Brasil', 'Política', 'Cidades', 'Economia', 'Cultura', 'Celebridades', 'Opinião'];

const CATEGORY_MAP = new Map(
  VALID_CATEGORIES.map((cat) => [
    cat.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
    cat,
  ])
);

export function normalizeCategory(rawCategory) {
  if (typeof rawCategory !== 'string') return 'Brasil';
  const key = rawCategory
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return CATEGORY_MAP.get(key) || 'Brasil';
}

// ─────────────────────────────────────────────
// Gera um slug limpo e otimizado para SEO
// ─────────────────────────────────────────────
export function generateSlug(title) {
  return slugify(String(title || ''), {
    lower: true,
    strict: true,
    locale: 'pt',
    trim: true,
  }).slice(0, 80) || `noticia-${Date.now()}`;
}

// ─────────────────────────────────────────────
// Monta o prompt editorial focado em SEO, E-E-A-T e profundidade
// ─────────────────────────────────────────────
export function buildRewritePrompt(rawArticle) {
  return `
Você é um redator jornalístico sênior do portal regional "Sobre o Povo" (sede em Rondonópolis - MT), especializado em cobertura de Mato Grosso e pautas nacionais de interesse do cidadão.

Sua missão é produzir uma reportagem original, aprofundada, clara e escaneável em português do Brasil, otimizada para Google Search, Google Notícias e Google Discover — SEM copiar frases da fonte e SEM inventar fatos.

**MATÉRIA-PRIMA (FATOS DA FONTE):**
Título original: ${rawArticle.title}
Resumo original: ${rawArticle.summary}
Corpo original: ${rawArticle.body}
Fonte: ${rawArticle.sourceName} (${rawArticle.sourceUrl})

**REGRAS EDITORIAIS E DE SEO (OBRIGATÓRIAS):**

1. **VERACIDADE ABSOLUTA (ZERO ALUCINAÇÃO):**
   - Baseie-se estritamente nos fatos presentes na matéria-prima acima. NUNCA invente números, datas, endereços, declarações, nomes ou órgãos que não estejam na fonte.
   - Se a matéria-prima for breve, aprofunde a clareza, a organização e o contexto prático para o leitor sem fabricar informações novas.

2. **TÍTULO OTIMIZADO PARA BUSCA E DISCOVER (SEM PADRÃO DE IA):**
   - Entre 50 e 85 caracteres (máximo absoluto de 105 caracteres).
   - Seja direto, factual e informativo, colocando o sujeito principal (órgão, pessoa ou fato) e a cidade de Mato Grosso logo no início quando for notícia regional.
   - EVITE o padrão artificial com dois-pontos genéricos (como "Violência em Cuiabá: ..." ou "Economia em alta: ...") e EVITE clichês como "Saiba tudo", "Entenda o impacto", "Veja detalhes", "Choca internautas".

3. **RESUMO / META DESCRIPTION ("summary"):**
   - Escreva 1 a 2 frases diretas entre 130 e 165 caracteres (máximo 240) complementando o título com o principal dado prático da notícia.

4. **ESTRUTURA E PROFUNDIDADE DO CORPO ("content" em HTML semântico):**
   - Meta de extensão: **400 a 650 palavras** quando a matéria-prima tiver substância (nunca abaixo de 280 palavras se houver material suficiente).
   - Use APENAS estas tags HTML: <p>, <h2>, <h3>, <strong>, <em>, <ul>, <li>, <div class="article-summary-box">. Não use <h1>, <img>, <script> ou estilos inline.
   - **Estrutura obrigatória do corpo:**
     a) **Parágrafo de lide (1º <p>):** Responda logo de início *o quê, quem, onde, quando e por quê*, destacando a cidade/estado em negrito quando relevante.
     b) **Quadro "Em resumo":** Logo após o 1º parágrafo, inclua o bloco:
        <div class="article-summary-box"><p>Em resumo</p><ul><li>Ponto-chave 1</li><li>Ponto-chave 2</li><li>Ponto-chave 3</li></ul></div>
        com 3 tópicos curtos e factuais resumindo o essencial.
     c) **Desenvolvimento com 2 a 3 subtítulos <h2>:** Organize os detalhes em seções com subtítulos <h2> objetivos e naturais para busca (ex.: *"O que aconteceu em Rondonópolis"*, *"Como funciona e quais são os prazos"*, *"O que dizem as autoridades"*, *"Atendimento e orientações"*), adaptados aos fatos reais da notícia.
     d) Use <strong> com moderação (apenas em 3 a 5 dados essenciais como prazos, valores, órgãos ou locais) para facilitar a leitura no celular.

5. **TEXTO ALTERNATIVO PARA GOOGLE IMAGENS ("imageAlt"):**
   - Crie uma descrição objetiva da cena/tema da matéria em até 120 caracteres (sem repetir literalmente o título) para uso no atributo alt da imagem de capa.

6. **CATEGORIA OBRIGATÓRIA ("category"):**
   - Escolha ESTRITAMENTE UMA destas 7 categorias oficiais: "Brasil", "Política", "Cidades", "Economia", "Cultura", "Celebridades" ou "Opinião".
   - Assuntos policiais, trânsito local, acidentes, saúde pública municipal, saneamento, prefeituras ou cotidiano regional de MT ➡️ "Cidades"
   - Esportes nacionais, notícias gerais do país ou internacionais ➡️ "Brasil"
   - Judiciário, STF, ALMT, Governo do Estado, eleições, emendas ou debates políticos ➡️ "Política"
   - Agronegócio, negócios locais, concursos públicos, mercado de trabalho, impostos ou finanças ➡️ "Economia"
   - Festivais, música, cinema, gastronomia, eventos culturais e arte ➡️ "Cultura"
   - Famosos, TV, novelas, reality shows e entretenimento de celebridades ➡️ "Celebridades"
   - Crônicas, artigos assinados ou editoriais ➡️ "Opinião"

7. **FICHA TÉCNICA E CRÉDITOS ("credits"):**
   - Foque sempre nas fontes primárias e oficiais mencionadas na notícia (prefeituras, batalhões da PM, delegacias da PJC, Politec, tribunais, secretarias, assessorias), omitindo o nome ou link de portais concorrentes (como G1, Resumo MT, Olhar Direto, MidiaNews).
   - Se nenhuma fonte específica for citada, use: "Informações apuradas junto a órgãos públicos e assessorias oficiais de Mato Grosso."

**RETORNE APENAS UM JSON VÁLIDO (sem blocos de markdown, sem texto antes ou depois):**
{
  "title": "Título factual direto (50-85 chars, máx 105)",
  "summary": "Resumo direto para meta description (130-165 chars)",
  "category": "UMA das 7 categorias oficiais",
  "content": "<p>Lide...</p><div class=\\"article-summary-box\\"><p>Em resumo</p><ul><li>...</li></ul></div><h2>Subtítulo</h2><p>...</p>",
  "imageAlt": "Descrição objetiva para Google Imagens (máx 120 chars)",
  "credits": "Ficha técnica das fontes oficiais"
}
`;
}

// ─────────────────────────────────────────────
// Normaliza e sanitiza o JSON devolvido pelo LLM
// ─────────────────────────────────────────────
function sanitizeParsedArticle(parsed, rawArticle) {
  const cleanTitle = String(parsed.title || rawArticle.title || '')
    .trim()
    .replace(/^["'“”]+|["'“”]+$/g, '')
    .slice(0, 115);

  const cleanSummary = String(parsed.summary || rawArticle.summary || cleanTitle)
    .trim()
    .replace(/^["'“”]+|["'“”]+$/g, '')
    .slice(0, 280);

  const cleanContent = String(parsed.content || '').trim();
  const cleanImageAlt = String(parsed.imageAlt || cleanTitle)
    .trim()
    .slice(0, 140);
  const cleanCredits = String(
    parsed.credits || 'Informações apuradas junto a órgãos públicos e assessorias oficiais de Mato Grosso.'
  ).trim();

  return {
    slug: generateSlug(cleanTitle),
    title: cleanTitle,
    summary: cleanSummary,
    category: normalizeCategory(parsed.category),
    content: cleanContent,
    imageAlt: cleanImageAlt,
    credits: cleanCredits,
    originalImageUrl: rawArticle.imageUrl,
    sourceUrl: rawArticle.sourceUrl,
    sourceName: rawArticle.sourceName,
  };
}

// ─────────────────────────────────────────────
// Reescreve um artigo usando a API do Gemini
// ─────────────────────────────────────────────
async function rewriteArticle(model, rawArticle) {
  const prompt = buildRewritePrompt(rawArticle);
  const result = await model.generateContent(prompt);
  const rawText = result.response.text().trim();

  // Remove backticks de markdown se presentes
  const jsonText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const parsed = JSON.parse(jsonText);

  return sanitizeParsedArticle(parsed, rawArticle);
}

// ─────────────────────────────────────────────
// Executa a requisição ao Gemini com lógica de Retry (429/503)
// ─────────────────────────────────────────────
async function rewriteArticleWithRetry(model, rawArticle, maxRetries = 3) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await rewriteArticle(model, rawArticle);
    } catch (err) {
      attempt++;
      const isRateLimit = err.message.includes('429') || err.message.includes('Quota exceeded') || err.message.includes('Too Many Requests');
      const isServiceUnavailable = err.message.includes('503') || err.message.includes('Unavailable') || err.message.includes('high demand');

      if ((isRateLimit || isServiceUnavailable) && attempt < maxRetries) {
        // Aguarda 60 segundos antes de tentar novamente para garantir a liberação da cota do Free Tier
        const waitTime = 60000;
        console.warn(`  ⚠️  Erro temporário na API do Gemini (${err.message.slice(0, 100)}...). Tentativa ${attempt}/${maxRetries}. Aguardando 60s para tentar novamente...`);
        await new Promise((r) => setTimeout(r, waitTime));
      } else {
        throw err; // Erro fatal ou esgotou as tentativas de revalidação
      }
    }
  }
}

// ─────────────────────────────────────────────
// Função principal de reescrita
// ─────────────────────────────────────────────
export async function rewriteArticles(rawArticles, dryRun = false) {
  console.log('\n✍️  MÓDULO DE REESCRITA — Processando artigos com Gemini...\n');

  if (dryRun) {
    console.log('  [DRY-RUN] Modo de teste: simulando reescrita sem chamar a API do Gemini.\n');
    return rawArticles.map((article, i) => ({
      slug: `artigo-teste-dry-run-${i + 1}`,
      title: `[SIMULADO] ${article.title}`,
      summary: `[SIMULADO] ${article.summary || 'Resumo simulado para dry-run.'}`,
      category: VALID_CATEGORIES[i % VALID_CATEGORIES.length],
      content: `<p>[SIMULADO] ${article.body?.slice(0, 200) || 'Corpo simulado para dry-run.'}</p><div class="article-summary-box"><p>Em resumo</p><ul><li>Fato principal simulado</li></ul></div><h2>Contexto</h2><p>Continuação simulada.</p>`,
      imageAlt: `Imagem ilustrativa sobre ${article.title}`,
      credits: `Matéria baseada em: ${article.sourceName} — ${article.sourceUrl}`,
      originalImageUrl: article.imageUrl,
      sourceUrl: article.sourceUrl,
      sourceName: article.sourceName,
    }));
  }

  const apiKeys = getApiKeyPool();
  if (apiKeys.length === 0) {
    throw new Error('GEMINI_API_KEY não definida nas variáveis de ambiente.');
  }

  let currentKeyIndex = 0;

  const getModel = (index) => {
    const genAI = new GoogleGenerativeAI(apiKeys[index]);
    return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  };

  let model = getModel(currentKeyIndex);
  const rewritten = [];
  const DELAY_MS = 55000; // 55 segundos de delay garante segurança máxima contra o limite de 5 RPM do Free Tier

  for (let i = 0; i < rawArticles.length; i++) {
    const article = rawArticles[i];
    console.log(`  [${i + 1}/${rawArticles.length}] Reescrevendo: "${article.title.slice(0, 60)}..."`);

    let success = false;
    let attemptsWithKeys = 0;

    while (!success && attemptsWithKeys < apiKeys.length) {
      try {
        const result = await rewriteArticleWithRetry(model, article, 2);
        rewritten.push(result);
        console.log(`  ✅ Sucesso — Categoria: ${result.category} | Slug: ${result.slug}`);
        success = true;
      } catch (err) {
        const errStr = err.message || '';
        const isBillingOrKeyError = errStr.includes('403') || errStr.includes('Forbidden') || errStr.toLowerCase().includes('dunning') || errStr.toLowerCase().includes('api key') || errStr.toLowerCase().includes('api_key');
        const isQuotaError = errStr.includes('429') || errStr.includes('Quota exceeded') || errStr.toLowerCase().includes('too many requests');

        if ((isBillingOrKeyError || isQuotaError) && apiKeys.length > 1) {
          attemptsWithKeys++;
          if (attemptsWithKeys < apiKeys.length) {
            currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
            console.warn(`  ⚠️  Falha com a chave no índice ${currentKeyIndex - 1} (${errStr.slice(0, 100)}...). Rotacionando para a chave reserva no índice ${currentKeyIndex}...`);
            model = getModel(currentKeyIndex);
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }
        }

        console.error(`  ❌ Falha definitiva ao reescrever artigo "${article.title}": ${errStr}`);
        break;
      }
    }

    if (success && i < rawArticles.length - 1) {
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }

  console.log(`\n📝 Total reescrito: ${rewritten.length} de ${rawArticles.length} artigos.`);
  return rewritten;
}
