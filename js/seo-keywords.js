/**
 * Gerador automático de palavras-chave (SEO) por matéria — Portal "Sobre o Povo".
 *
 * Módulo ESM sem dependências de DOM ou Node: é usado tanto no navegador (js/app.js)
 * quanto na pré-renderização estática (scripts/prerender.js).
 *
 * Estratégia:
 *  1. Tags manuais (campo opcional `tags`/`keywords` da matéria), se existirem.
 *  2. Entidades do título (nomes próprios, órgãos, siglas: "Receita Federal", "TSE", "BR-163").
 *  3. Cidades de Mato Grosso citadas no título/resumo/corpo.
 *  4. Temas detectados por dicionário ("segurança pública", "concurso público", "agronegócio"...).
 *  5. Termos regionais (somente quando a matéria é realmente de MT) + editoria + marca.
 */

export const SITE_KEYWORDS = [
  'portal de notícias mt',
  'notícias de mato grosso',
  'cuiabá notícias',
  'rondonópolis notícias',
  'várzea grande notícias',
  'jornalismo regional mt',
  'sobre o povo'
];

// Palavras-chave e descrições específicas de cada editoria
export const CATEGORY_SEO = {
  'Brasil': {
    description: 'Acompanhe as principais notícias do Brasil, decisões nacionais, economia, esportes e acontecimentos de impacto para os mato-grossenses.',
    keywords: ['notícias do brasil', 'notícias nacionais', 'brasil hoje', 'últimas notícias', 'sobre o povo']
  },
  'Política': {
    description: 'Cobertura política de Mato Grosso e Brasília: Assembleia Legislativa, Governo do Estado, prefeituras, eleições e bastidores do poder.',
    keywords: ['política mt', 'política de mato grosso', 'assembleia legislativa mt', 'governo de mato grosso', 'eleições', 'política nacional', 'sobre o povo']
  },
  'Cidades': {
    description: 'Últimas notícias de Cuiabá, Várzea Grande, Rondonópolis, Sinop, Sorriso e municípios de Mato Grosso: trânsito, segurança, serviços e cotidiano.',
    keywords: ['notícias de cuiabá', 'notícias de várzea grande', 'notícias de rondonópolis', 'notícias de sinop', 'cidades de mato grosso', 'segurança pública mt', 'trânsito cuiabá', 'sobre o povo']
  },
  'Economia': {
    description: 'Notícias de economia, agronegócio em Mato Grosso, comércio local, mercado de trabalho, finanças pessoais e indicadores econômicos.',
    keywords: ['economia mt', 'agronegócio mato grosso', 'mercado de trabalho', 'concursos públicos', 'finanças pessoais', 'economia brasileira', 'sobre o povo']
  },
  'Cultura': {
    description: 'Agenda cultural, eventos regionais, gastronomia cuiabana, música, cinema, arte e tradições de Mato Grosso e do Brasil.',
    keywords: ['cultura mato grosso', 'agenda cultural cuiabá', 'eventos em cuiabá', 'música', 'cinema', 'gastronomia cuiabana', 'sobre o povo']
  },
  'Celebridades': {
    description: 'Tudo sobre famosos, entretenimento, televisão, música, bastidores das celebridades e assuntos em alta nas redes sociais.',
    keywords: ['celebridades', 'famosos', 'entretenimento', 'notícias de famosos', 'tv e novelas', 'sobre o povo']
  },
  'Opinião': {
    description: 'Artigos de opinião, análises, colunas e editoriais sobre os temas que movimentam Mato Grosso e o Brasil.',
    keywords: ['artigos de opinião', 'colunistas', 'análise política', 'editorial', 'opinião mato grosso', 'sobre o povo']
  }
};

// Municípios de Mato Grosso (nomes ambíguos com palavras comuns ou nomes de pessoa foram excluídos)
const MT_CITIES = [
  'Cuiabá', 'Várzea Grande', 'Rondonópolis', 'Sinop', 'Sorriso', 'Tangará da Serra', 'Cáceres',
  'Primavera do Leste', 'Lucas do Rio Verde', 'Barra do Garças', 'Alta Floresta', 'Pontes e Lacerda',
  'Nova Mutum', 'Campo Verde', 'Juína', 'Colniza', 'Guarantã do Norte', 'Peixoto de Azevedo',
  'Juara', 'Poconé', 'Mirassol d\'Oeste', 'Campo Novo do Parecis', 'Sapezal', 'Colíder', 'Jaciara',
  'Barra do Bugres', 'Diamantino', 'Confresa', 'Canarana', 'Querência', 'Nova Xavantina', 'Água Boa',
  'Paranatinga', 'Chapada dos Guimarães', 'Santo Antônio de Leverger', 'Nossa Senhora do Livramento',
  'Comodoro', 'Brasnorte', 'São José do Rio Claro', 'Aripuanã', 'Juruena', 'Cotriguaçu', 'Matupá',
  'Vila Rica', 'São Félix do Araguaia', 'Alto Araguaia', 'Alto Garças', 'Pedra Preta', 'Juscimeira',
  'Dom Aquino', 'Poxoréu', 'Guiratinga', 'Itiquira', 'Rosário Oeste', 'Nobres', 'Acorizal',
  'Barão de Melgaço', 'Araputanga', 'Jauru', 'Vila Bela da Santíssima Trindade', 'Nova Olímpia',
  'Arenápolis', 'Marcelândia', 'Nova Canaã do Norte', 'Terra Nova do Norte', 'Ribeirão Cascalheira',
  'Gaúcha do Norte', 'Nova Bandeirantes', 'Paranaíta', 'Apiacás', 'Tapurah', 'Nova Ubiratã',
  'Ipiranga do Norte', 'Santa Rita do Trivelato', 'Campos de Júlio', 'Porto Alegre do Norte',
  'Nova Monte Verde', 'Carlinda', 'Itaúba', 'São José dos Quatro Marcos', 'Glória d\'Oeste'
];

// Indícios de que a matéria é de Mato Grosso (testados no texto sem acentos)
const MT_ANCHORS = [
  /mato grosso(?! do sul)/i,
  /mato-grossens/i,
  /baixada cuiabana/i,
  /cuiaban[oa]s?\b/i,
  /pantanal mato/i,
  /(^|[^a-z])(almt|tjmt|tce-mt|mpmt|mp-mt|ufmt|ifmt|unemat|sesp-mt|detran-mt|sema-mt|seduc-mt|ses-mt|pm-mt|pjc-mt)([^a-z]|$)/i,
  /(^|[^A-Za-z])MT([^A-Za-z]|$)/ // sigla "MT" em maiúsculas
];

// Dicionário de temas: regex (texto minúsculo sem acentos) -> palavra-chave de busca
const TOPICS = [
  [/concurso|edital|processo seletivo/, 'concurso público'],
  [/vagas? de emprego|desemprego|mercado de trabalho|carteira assinada/, 'mercado de trabalho'],
  [/\bagro|\bsoja\b|\bmilho\b|\bsafra|pecuari|\brebanho|\balgodao\b|produtores? rura/, 'agronegócio'],
  [/eleic|\beleit|candidat[oa]s? (a |à |ao )?(prefeit|governador|vereador|deputad|senador|presiden|elei)|cassac|diplomad|\btse\b|\btre\b|\burnas?\b/, 'eleições'],
  [/homicidio|assassin|latrocinio|tiroteio|baleado|esfaquead|\bmort[oa]s?\b|executand|execucao|refem|sequestr|\broubo|assalto|\bfurto|trafico de drogas|\bpres[oa]s? em flagrante|policia (militar|civil)/, 'segurança pública'],
  [/acidente|colisao|capotamento|atropel|\bbr-\d{3}\b|rodovia/, 'acidente de trânsito'],
  [/transito|onibus|transporte coletivo|transporte publico|\bbrt\b|\bvlt\b|passagem de onibus/, 'transporte público'],
  [/umidade do ar|baixa umidade|\bcalor\b|temperatura|\bchuvas?\b|tempestade|frente fria|previsao do tempo|\binmet\b|onda de (calor|frio)/, 'previsão do tempo'],
  [/queimada|incendio florestal|focos de calor|fumaca/, 'queimadas'],
  [/\bimpostos?\b|tributari|tributac|receita federal|imposto de renda|simples nacional|\blci\b|\blca\b/, 'impostos'],
  [/\bsaude\b|hospita|\bsus\b|vacina|dengue|chikungunya|\bupa\b|pronto-socorro|\bmedic[oa]s?\b|medicament/, 'saúde'],
  [/\bescolas?\b|educacao|\benem\b|universidade|vestibular|\balunos\b|professores/, 'educação'],
  [/\bgolpes?\b|fraude|estelionat|\bpix\b|clonad/, 'golpes e fraudes'],
  [/ciberne|ciberseg|hacker|vazamento de dados|vazarem|dados pessoais/, 'segurança digital'],
  [/inteligencia artificial|\bia generativa|chatgpt|\bgemini\b/, 'inteligência artificial'],
  [/tribunal de contas|\btce\b|sobrepreco|superfaturamento|desvio de recursos/, 'fiscalização de contas públicas'],
  [/assembleia legislativa|deputad[oa]s? estadu|\balmt\b/, 'assembleia legislativa'],
  [/prefeit|camara municipal|vereador/, 'prefeitura'],
  [/governador|governo do estado|mauro mendes|otaviano pivetta/, 'governo estadual'],
  [/\blula\b|presidente da republica|planalto|ministerio(?! publico)|ministro|itamaraty|governo federal/, 'governo federal'],
  [/\bstf\b|\bstj\b|justica|tribunal de justica|ministerio publico|condenac|julgamento|processo judicial|sentenca/, 'justiça'],
  [/futebol|campeonato brasileiro|brasileirao|copa do (brasil|mundo)|cuiaba esporte clube/, 'futebol'],
  [/\bshows?\b|\bturne|\balbu(m|ns)\b|\bdiscos?\b|\bvinil\b|\bcantor(a|es)?\b|\bbandas?\b|\bmusica|\bmpb\b|\bsamba|sertanej/, 'música'],
  [/\bcinemas?\b|\bfilmes?\b|bilheteria|streaming|netflix|disney\+|hbo/, 'cinema e séries'],
  [/\bgames?\b|videogame|\bgta\b|playstation|xbox/, 'games'],
  [/\blivros?\b|literatura|escritor/, 'literatura']
];

const ENTITY_STOP_SINGLE = new Set([
  'Justiça', 'Governo', 'Estado', 'Polícia', 'Prefeitura', 'Câmara', 'País', 'Após', 'Saiba',
  'Veja', 'Entenda', 'Confira', 'Fim', 'Ex', 'Novo', 'Nova', 'Família', 'Interior', 'Executivo'
]);

// Palavras que começam frases e não fazem parte de nomes próprios
const SENTENCE_STARTERS = new Set([
  'O', 'A', 'Os', 'As', 'Um', 'Uma', 'Em', 'No', 'Na', 'Nos', 'Nas', 'Com', 'Para', 'Após', 'Durante',
  'Segundo', 'Sem', 'Sob', 'Por', 'Pela', 'Pelo', 'Ao', 'Aos', 'Até', 'Entre', 'Desde', 'Mais', 'Menos'
]);

// Entidades frequentes que costumam abrir manchetes (primeira palavra do título)
const KNOWN_ENTITIES = new Set([
  'Lula', 'Bolsonaro', 'Alckmin', 'Haddad', 'Moraes', 'Itamaraty', 'Petrobras', 'Anvisa', 'Ibama',
  'Detran', 'Inmet', 'Ibge', 'IBGE', 'INSS', 'Caixa', 'Pix', 'PIX', 'Senado', 'Congresso', 'Planalto',
  'Mendes', 'Pivetta', 'Botelho', 'Abilio', 'Emanuel', 'Unemat', 'UFMT', 'Sema', 'Sesp', 'Seduc'
]);

const CONNECTORS = new Set(['de', 'da', 'do', 'dos', 'das', 'd\'']);

export function stripAccents(text) {
  return String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeKey(text) {
  return stripAccents(text).toLowerCase().replace(/\s+/g, ' ').trim();
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseManualTags(article) {
  const raw = article.tags ?? article.keywords ?? null;
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : String(raw).split(',');
  return list.map(t => String(t).trim()).filter(Boolean);
}

/** Retorna as cidades de MT citadas no texto, na ordem da primeira ocorrência. */
export function detectMtCities(text) {
  const plain = stripAccents(String(text || '').replace(/[’`´]/g, '\''));
  const found = [];
  for (const city of MT_CITIES) {
    const pattern = new RegExp(`(^|[^A-Za-z])${escapeRegExp(stripAccents(city))}([^A-Za-z]|$)`);
    const match = plain.match(pattern);
    if (match) found.push({ city, index: match.index });
  }
  return found.sort((a, b) => a.index - b.index).map(f => f.city);
}

function isRegionalText(text) {
  const plain = stripAccents(text);
  return MT_ANCHORS.some(rx => rx.test(plain));
}

const CLEAN_EDGES = /^[\s"'“”‘’(«\[]+|[\s"'“”‘’)»\],;:.!?…]+$/g;

function isTitleCase(text) {
  const words = String(text || '')
    .split(/\s+/)
    .map(w => w.replace(CLEAN_EDGES, ''))
    .filter(w => w.length >= 4 && /^[A-Za-zÀ-ÿ]/.test(w));
  if (words.length < 4) return false;
  const capCount = words.filter(w => /^[A-ZÀ-ÖØ-Þ]/.test(w)).length;
  return capCount / words.length >= 0.65;
}

/**
 * Extrai nomes próprios/siglas de um texto ("Receita Federal", "Deltan Dallagnol", "TSE").
 * @param {string} text - texto analisado (título ou resumo)
 * @param {string} contextText - texto de apoio para validar a primeira palavra da frase
 * @param {{multiWordOnly?: boolean, acronymsOnly?: boolean}} [opts]
 */
function extractEntities(text, contextText, opts = {}) {
  const tokens = String(text || '').split(/\s+/).filter(Boolean);
  const runs = [];
  let current = [];
  let currentStart = -1;

  const isAcronym = (word) => /^[A-Z0-9][A-Z0-9-]{1,7}$/.test(word) && /[A-Z]/.test(word);

  if (opts.acronymsOnly) {
    const found = [];
    for (const rawToken of tokens) {
      const word = rawToken.replace(CLEAN_EDGES, '');
      if (!word) continue;
      if (isAcronym(word) && word.length >= 2 && !/^(R|MT|BR)$/.test(word)) {
        found.push(word);
      } else if (KNOWN_ENTITIES.has(word)) {
        found.push(word);
      }
    }
    return found;
  }

  const isCapitalized = (word) =>
    /^[A-ZÀ-ÖØ-Þ]/.test(word) &&
    !/[$€]/.test(word) &&
    !/^\d+$/.test(word) &&
    !/-[a-zà-ÿ]/.test(word); // "Ex-bilionária" não é nome próprio

  const closeRun = () => {
    while (current.length && CONNECTORS.has(current[current.length - 1].toLowerCase())) current.pop();
    if (current.length) runs.push({ words: current, start: currentStart });
    current = [];
    currentStart = -1;
  };

  tokens.forEach((rawToken, i) => {
    const word = rawToken.replace(CLEAN_EDGES, '');
    const breaksAfter = /[,;:.!?…]["'”’)]*$/.test(rawToken);
    if (!word) { closeRun(); return; }

    if (isCapitalized(word)) {
      if (!current.length) currentStart = i;
      current.push(word);
    } else if (current.length && CONNECTORS.has(word.toLowerCase())) {
      current.push(word);
    } else {
      closeRun();
    }
    if (breaksAfter) closeRun();
  });
  closeRun();

  const context = String(contextText || '');
  // A palavra aparece como nome próprio no meio de alguma frase do texto de apoio?
  const appearsMidSentence = (word) =>
    new RegExp(`[^.!?:\\s]\\s+${escapeRegExp(word)}(?![A-Za-zÀ-ÿ])`).test(context);

  const entities = [];
  for (const run of runs) {
    let words = [...run.words];
    // Remove palavras de início de frase que não fazem parte do nome ("A Receita Federal" -> "Receita Federal")
    while (words.length && SENTENCE_STARTERS.has(words[0])) {
      words.shift();
      while (words.length && CONNECTORS.has(words[0].toLowerCase())) words.shift();
    }
    if (!words.length) continue;

    const capitalizedCount = words.filter(w => !CONNECTORS.has(w.toLowerCase())).length;
    if (opts.multiWordOnly && capitalizedCount < 2) continue;

    if (words.length === 1) {
      const word = words[0];
      if (ENTITY_STOP_SINGLE.has(word) || word.length < 2) continue;
      const startsSentence =
        run.start === 0 || /[.!?…]["'”’)]*$/.test(tokens[run.start - 1] || '');
      if (startsSentence && words[0] === run.words[0] && !isAcronym(word) && !KNOWN_ENTITIES.has(word) && !appearsMidSentence(word)) {
        // Primeira palavra de frase só conta se for nome próprio comprovado
        continue;
      }
    }
    entities.push(words.join(' '));
  }
  return entities;
}

function detectTopics(text) {
  const plain = normalizeKey(text);
  const topics = [];
  for (const [rx, keyword] of TOPICS) {
    if (rx.test(plain)) topics.push(keyword);
  }
  return topics;
}

const CATEGORY_TERMS = {
  'Brasil': { regional: 'notícias do brasil', national: 'notícias do brasil' },
  'Política': { regional: 'política mt', national: 'política nacional' },
  'Cidades': { regional: 'cidades de mato grosso', national: 'notícias das cidades' },
  'Economia': { regional: 'economia mt', national: 'economia brasileira' },
  'Cultura': { regional: 'cultura mato grosso', national: 'cultura' },
  'Celebridades': { regional: 'celebridades', national: 'famosos' },
  'Opinião': { regional: 'opinião mato grosso', national: 'artigos de opinião' }
};

/**
 * Analisa a matéria e devolve as palavras-chave específicas dela.
 * @param {{title?: string, summary?: string, category?: string, content?: string, tags?: any, keywords?: any}} article
 * @param {{limit?: number}} [options]
 * @returns {{keywords: string[], cities: string[], primaryCity: string|null, isRegional: boolean, topics: string[], entities: string[]}}
 */
export function analyzeArticleSeo(article = {}, options = {}) {
  const limit = options.limit || 12;
  const title = article.title || '';
  const summary = article.summary || '';
  const category = resolveCategoryName(article.category || '');
  const bodyStart = stripHtml(article.content).slice(0, 1500);

  const headlineText = `${title}. ${summary}`;

  // Cidades: prioriza as citadas no título/resumo; o corpo complementa
  const cities = [...new Set([...detectMtCities(headlineText), ...detectMtCities(bodyStart)])];
  const isRegional = cities.length > 0 || isRegionalText(headlineText) || isRegionalText(bodyStart);

  const cityKeys = new Set(cities.map(normalizeKey));
  const titleIsTitleCase = isTitleCase(title);
  const titleEntities = extractEntities(title, `${summary} ${bodyStart}`, {
    acronymsOnly: titleIsTitleCase
  });
  const summaryEntities = extractEntities(summary, bodyStart, {
    multiWordOnly: !titleIsTitleCase
  }).slice(0, titleIsTitleCase ? 4 : 2);
  const entities = [...new Set(
    [...titleEntities, ...summaryEntities].map(e => e.replace(/\s+MT$/, '').trim())
  )].filter(e => {
    const key = normalizeKey(e);
    return !cityKeys.has(key) && key !== 'mato grosso';
  });

  const topics = [...new Set([...detectTopics(headlineText), ...detectTopics(bodyStart)])];

  const candidates = [];
  candidates.push(...parseManualTags(article));
  candidates.push(...entities.slice(0, 5));
  cities.slice(0, 3).forEach((city, i) => {
    candidates.push(city);
    if (i === 0) candidates.push(`notícias de ${city}`);
  });
  candidates.push(...topics.slice(0, 3));
  if (topics.length && cities.length) {
    candidates.push(`${topics[0]} em ${cities[0]}`);
  }
  if (isRegional) {
    candidates.push('mato grosso', 'notícias de mato grosso');
  }
  const catTerms = CATEGORY_TERMS[category];
  if (catTerms) {
    candidates.push(isRegional ? catTerms.regional : catTerms.national);
  } else if (category) {
    candidates.push(category.toLowerCase());
  }
  candidates.push('sobre o povo');

  // Deduplicação ignorando acentos/maiúsculas, preservando a ordem de relevância
  const seen = new Set();
  const keywords = [];
  for (const kw of candidates) {
    const clean = String(kw).replace(/\s+/g, ' ').trim();
    const key = normalizeKey(clean);
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    keywords.push(clean);
  }

  // A marca sempre fica no fim da lista, mesmo quando o limite corta outros termos
  let finalKeywords = keywords;
  if (keywords.length > limit) {
    finalKeywords = [...keywords.slice(0, limit - 1).filter(k => k !== 'sobre o povo'), 'sobre o povo'];
  }

  return {
    keywords: finalKeywords,
    cities,
    primaryCity: cities[0] || null,
    isRegional,
    topics,
    entities
  };
}

export function buildArticleKeywords(article, options) {
  return analyzeArticleSeo(article, options).keywords;
}

export function getCategoryKeywords(category) {
  const resolved = resolveCategoryName(category);
  const entry = CATEGORY_SEO[resolved];
  return entry ? entry.keywords : [`notícias de ${String(category || '').toLowerCase()}`, 'sobre o povo'];
}

export function getCategoryDescription(category) {
  const resolved = resolveCategoryName(category);
  const entry = CATEGORY_SEO[resolved];
  return entry
    ? entry.description
    : `Acompanhe as últimas notícias sobre ${category} no portal Sobre o Povo.`;
}

/** Busca a editoria pelo nome ignorando acentos/maiúsculas (ex.: "politica" -> "Política"). */
export function resolveCategoryName(category) {
  const key = normalizeKey(category);
  return Object.keys(CATEGORY_SEO).find(name => normalizeKey(name) === key) || category;
}
