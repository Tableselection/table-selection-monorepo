// ═══════════════════════════════════════════════════════
// MARKETING ENGINE — Content generator with Claude AI
// Table Selection Enterprise v1.0
// Posts, stories, reels, carousels — 30 themes
// ═══════════════════════════════════════════════════════

var config = require('../config');
var database = require('./database');
var eventBus = require('./event-bus');

var Anthropic = null;
var anthropic = null;

function getClient() {
  try {
    if (!anthropic && config.anthropic.apiKey) {
      if (!Anthropic) {
        Anthropic = require('@anthropic-ai/sdk');
      }
      anthropic = new Anthropic({ apiKey: config.anthropic.apiKey });
    }
    return anthropic;
  } catch (err) {
    console.error('[MARKETING] Client init error:', err.message);
    return null;
  }
}

// ─── 30 THEMES ─────────────────────────────────────────

var themes = [
  'dicas_nlh', 'dicas_plo', 'dicas_torneio', 'dicas_bankroll',
  'clube_destaque', 'app_comparativo', 'rakeback_explicacao', 'fish_score',
  'historia_sucesso', 'depoimento_jogador', 'antes_depois', 'meta_mensal',
  'novidade_plataforma', 'novo_clube', 'torneio_especial', 'overlay_alerta',
  'motivacional', 'frase_poker', 'humor_poker', 'meme_poker',
  'tutorial_deposito', 'tutorial_saque', 'tutorial_app', 'faq_resposta',
  'promocao_rakeback', 'bonus_indicacao', 'desafio_semanal', 'ranking_jogadores',
  'calendario_torneios', 'resumo_semanal',
];

// ─── GENERATE POST ─────────────────────────────────────

/**
 * Generate marketing post content using Claude AI
 * @param {string} tipo - Content type (post, story, reel, carousel)
 * @param {string} tema - Theme from the themes array
 * @param {number} orgId - Organization ID
 * @returns {Promise<object>}
 */
async function generatePost(tipo, tema, orgId) {
  try {
    var client = getClient();

    var prompt = [
      'Gere conteudo de marketing para uma agencia de poker online (Table Selection Poker).',
      '',
      'Tipo: ' + (tipo || 'post'),
      'Tema: ' + (tema || 'dicas_nlh'),
      '',
      'A empresa conecta jogadores a 78+ clubes em 5 plataformas: PPPoker, PokerBros, ClubGG, Suprema, UPoker.',
      'Diferenciais: rakeback ate 80%, pagamento toda segunda, suporte 24h, +78 clubes.',
      '',
      'Responda em JSON com: { "titulo": "...", "texto": "...", "hashtags": "...", "cta": "..." }',
      'Use portugues brasileiro, tom amigavel e profissional.',
      tipo === 'carousel' ? 'Para carousel, inclua "slides": ["slide1", "slide2", ...]' : '',
    ].join('\n');

    var content = {
      tipo: tipo || 'post',
      tema: tema || 'dicas_nlh',
      titulo: '',
      texto: '',
      hashtags: '#poker #tableselection #rakeback',
      cta: 'Fale conosco no WhatsApp!',
    };

    if (client) {
      var response = await client.messages.create({
        model: config.anthropic.model,
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      });

      var text = '';
      response.content.forEach(function (block) {
        if (block.type === 'text') text += block.text;
      });

      // Try to parse JSON from response
      try {
        var jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          var parsed = JSON.parse(jsonMatch[0]);
          content.titulo = parsed.titulo || content.titulo;
          content.texto = parsed.texto || content.texto;
          content.hashtags = parsed.hashtags || content.hashtags;
          content.cta = parsed.cta || content.cta;
          if (parsed.slides) content.slides = parsed.slides;
        }
      } catch (parseErr) {
        content.texto = text;
      }
    } else {
      // Fallback without AI
      content.titulo = 'Post sobre ' + (tema || 'poker');
      content.texto = 'Confira as melhores mesas de poker com rakeback ate 80%! Table Selection Poker - sua agencia de confianca.';
    }

    // Save to database
    var db = database.getDb();
    if (db) {
      db.run(
        'INSERT INTO marketing_content (org_id, tipo, conteudo, status) VALUES (?, ?, ?, ?)',
        [orgId || 1, tipo || 'post', JSON.stringify(content), 'rascunho']
      );
      database.save();
    }

    eventBus.emitir('post.gerado', { tipo: tipo, tema: tema, org_id: orgId });
    return content;
  } catch (err) {
    console.error('[MARKETING] generatePost error:', err.message);
    return { error: err.message, tipo: tipo, tema: tema };
  }
}

// ─── GENERATE CAROUSEL ─────────────────────────────────

/**
 * Generate multi-slide carousel content
 * @param {string} tema - Theme
 * @param {number} slides - Number of slides (3-10)
 * @param {number} orgId - Organization ID
 * @returns {Promise<object>}
 */
async function generateCarousel(tema, slides, orgId) {
  try {
    var numSlides = Math.min(Math.max(parseInt(slides, 10) || 5, 3), 10);
    var content = await generatePost('carousel', tema, orgId);
    if (!content.slides || content.slides.length === 0) {
      content.slides = [];
      for (var i = 0; i < numSlides; i++) {
        content.slides.push('Slide ' + (i + 1) + ': ' + (tema || 'poker'));
      }
    }
    return content;
  } catch (err) {
    console.error('[MARKETING] generateCarousel error:', err.message);
    return { error: err.message };
  }
}

// ─── GET AVAILABLE THEMES ──────────────────────────────

function getThemes() {
  return themes.slice();
}

// ─── GET CONTENT BY ORG ────────────────────────────────

function getContentByOrg(orgId, limit) {
  try {
    var db = database.getDb();
    if (!db) return [];
    var n = limit || 20;
    return database.all(
      'SELECT * FROM marketing_content WHERE org_id = ? ORDER BY criado_em DESC LIMIT ?',
      [orgId || 1, n]
    );
  } catch (err) {
    console.error('[MARKETING] getContentByOrg error:', err.message);
    return [];
  }
}

module.exports = {
  generatePost: generatePost,
  generateCarousel: generateCarousel,
  getThemes: getThemes,
  getContentByOrg: getContentByOrg,
  themes: themes,
};
