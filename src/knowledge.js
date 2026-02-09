// ═══════════════════════════════════════════════════════
// KNOWLEDGE — Base de conhecimento (clubes, fish score)
// Table Selection Enterprise
// ═══════════════════════════════════════════════════════

var fs = require('fs');
var path = require('path');
var csvParse = require('csv-parse/sync');

var clubes = [];
var conhecimento = '';

/**
 * Carregar dados do CSV e knowledge base
 */
function load() {
  try {
    var csvPath = path.join(__dirname, '..', 'data', 'jogos.csv');
    if (fs.existsSync(csvPath)) {
      var raw = fs.readFileSync(csvPath, 'utf-8');
      clubes = csvParse.parse(raw, { columns: true, skip_empty_lines: true, trim: true });
      console.log('[KNOWLEDGE] Loaded ' + clubes.length + ' clubes from CSV');
    } else {
      console.warn('[KNOWLEDGE] jogos.csv not found at', csvPath);
      clubes = [];
    }

    var mdPath = path.join(__dirname, '..', 'data', 'conhecimento.md');
    if (fs.existsSync(mdPath)) {
      conhecimento = fs.readFileSync(mdPath, 'utf-8');
      console.log('[KNOWLEDGE] Loaded conhecimento.md');
    }
  } catch (err) {
    console.error('[KNOWLEDGE] Load error:', err.message);
  }
}

/**
 * Buscar clubes com filtros
 * @param {object} filters - { app, modalidade, stake, rakeback_min }
 * @returns {Array}
 */
function buscarClubes(filters) {
  try {
    var results = clubes.slice();
    if (!filters) return results.slice(0, 20);

    if (filters.app) {
      results = results.filter(function (c) {
        return c.app && c.app.toLowerCase().includes(filters.app.toLowerCase());
      });
    }
    if (filters.modalidade) {
      results = results.filter(function (c) {
        return c.modalidades && c.modalidades.toLowerCase().includes(filters.modalidade.toLowerCase());
      });
    }
    if (filters.stake) {
      results = results.filter(function (c) {
        return c.stakes && c.stakes.toLowerCase().includes(filters.stake.toLowerCase());
      });
    }
    if (filters.rakeback_min) {
      var minRb = parseFloat(filters.rakeback_min);
      results = results.filter(function (c) {
        var rb = parseFloat((c.rakeback || '0').replace('%', ''));
        return rb >= minRb;
      });
    }

    return results.slice(0, 20);
  } catch (err) {
    console.error('[KNOWLEDGE] buscarClubes error:', err.message);
    return [];
  }
}

/**
 * Detalhes de um clube especifico
 * @param {string} name - Nome do clube
 * @returns {object|null}
 */
function detalheClube(name) {
  try {
    if (!name) return null;
    var found = clubes.find(function (c) {
      return c.clube && c.clube.toLowerCase() === name.toLowerCase();
    });
    if (!found) {
      found = clubes.find(function (c) {
        return c.clube && c.clube.toLowerCase().includes(name.toLowerCase());
      });
    }
    return found || null;
  } catch (err) {
    console.error('[KNOWLEDGE] detalheClube error:', err.message);
    return null;
  }
}

/**
 * Recomendar clubes com base no perfil do jogador
 * @param {object} profile - { modalidade, stake, app_preferido }
 * @returns {Array}
 */
function recomendarClubes(profile) {
  try {
    var results = clubes.slice();

    if (profile && profile.modalidade) {
      results = results.filter(function (c) {
        return c.modalidades && c.modalidades.toLowerCase().includes(profile.modalidade.toLowerCase());
      });
    }

    if (profile && profile.app_preferido) {
      results = results.filter(function (c) {
        return c.app && c.app.toLowerCase().includes(profile.app_preferido.toLowerCase());
      });
    }

    results.sort(function (a, b) {
      var starsA = parseInt(a.traffic_stars, 10) || 0;
      var starsB = parseInt(b.traffic_stars, 10) || 0;
      return starsB - starsA;
    });

    return results.slice(0, 5);
  } catch (err) {
    console.error('[KNOWLEDGE] recomendarClubes error:', err.message);
    return [];
  }
}

/**
 * Calcular rakeback para um clube e volume
 * @param {string} clubeNome - Nome do clube
 * @param {number} volume - Volume em BRL
 * @returns {object}
 */
function calcularRakeback(clubeNome, volume) {
  try {
    var clube = detalheClube(clubeNome);
    if (!clube) {
      return { error: 'Clube nao encontrado', clube: clubeNome };
    }
    var rbPercent = parseFloat((clube.rakeback || '0').replace('%', ''));
    var rakebackValue = ((volume || 0) * rbPercent) / 100;
    return {
      clube: clube.clube,
      app: clube.app,
      rakeback_percent: rbPercent,
      volume: volume || 0,
      rakeback_value: Math.round(rakebackValue * 100) / 100,
    };
  } catch (err) {
    console.error('[KNOWLEDGE] calcularRakeback error:', err.message);
    return { error: err.message };
  }
}

/**
 * Calculate fish score for a club (Enterprise feature)
 * Score 0-100 based on: traffic, rakeback, game variety
 * @param {string} clubeNome - Nome do clube
 * @returns {object}
 */
function getFishScore(clubeNome) {
  try {
    var clube = detalheClube(clubeNome);
    if (!clube) {
      return { error: 'Clube nao encontrado', clube: clubeNome, score: 0 };
    }

    // Traffic component (0-40 points)
    var trafficStars = parseInt(clube.traffic_stars, 10) || 0;
    var trafficScore = Math.min(trafficStars * 8, 40);

    // Rakeback component (0-30 points)
    var rbPercent = parseFloat((clube.rakeback || '0').replace('%', ''));
    var rakebackScore = Math.min(rbPercent * 0.375, 30);

    // Game variety component (0-30 points)
    var gameFields = ['nlh', 'plo4', 'plo5', 'plo6', 'ofc', 'mtt', 'hu'];
    var gamesAvailable = 0;
    gameFields.forEach(function (field) {
      if (clube[field] && clube[field].toLowerCase() === 'true') {
        gamesAvailable++;
      }
    });
    var varietyScore = Math.round((gamesAvailable / gameFields.length) * 30);

    var totalScore = Math.round(trafficScore + rakebackScore + varietyScore);

    return {
      clube: clube.clube,
      app: clube.app,
      score: Math.min(totalScore, 100),
      breakdown: {
        traffic: Math.round(trafficScore),
        rakeback: Math.round(rakebackScore),
        variety: varietyScore,
      },
      rating: totalScore >= 80 ? 'Excelente' : totalScore >= 60 ? 'Bom' : totalScore >= 40 ? 'Regular' : 'Fraco',
    };
  } catch (err) {
    console.error('[KNOWLEDGE] getFishScore error:', err.message);
    return { error: err.message, score: 0 };
  }
}

/**
 * Get all clubs data
 * @returns {Array}
 */
function getAllClubes() {
  return clubes;
}

/**
 * Get knowledge base text
 * @returns {string}
 */
function getConhecimento() {
  return conhecimento;
}

module.exports = {
  load: load,
  buscarClubes: buscarClubes,
  detalheClube: detalheClube,
  recomendarClubes: recomendarClubes,
  calcularRakeback: calcularRakeback,
  getFishScore: getFishScore,
  getAllClubes: getAllClubes,
  getConhecimento: getConhecimento,
};
