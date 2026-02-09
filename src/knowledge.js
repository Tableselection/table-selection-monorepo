const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

const CSV_PATH = path.join(__dirname, '..', 'data', 'jogos.csv');

let clubs = [];

/**
 * Load clubs from CSV file.
 */
function loadCsv() {
  try {
    if (!fs.existsSync(CSV_PATH)) {
      console.warn('[KNOWLEDGE] CSV file not found at ' + CSV_PATH);
      return [];
    }
    const content = fs.readFileSync(CSV_PATH, 'utf-8');
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
    clubs = records.map(function(r) {
      return {
        app: r.app || '',
        clube: r.clube || '',
        union: r.union || '',
        rakeback: r.rakeback || '',
        chip_value: r.chip_value || '',
        traffic_stars: parseInt(r.traffic_stars, 10) || 0,
        stakes: r.stakes || '',
        modalidades: r.modalidades || '',
        nlh: r.nlh === 'True',
        plo4: r.plo4 === 'True',
        plo5: r.plo5 === 'True',
        plo6: r.plo6 === 'True',
        ofc: r.ofc === 'True',
        mtt: r.mtt === 'True',
        hu: r.hu === 'True',
        notes: r.notes || '',
        club_id: r.club_id || '',
        ref_id: r.ref_id || '',
      };
    });
    console.log('[KNOWLEDGE] Loaded ' + clubs.length + ' clubs from CSV');
    return clubs;
  } catch (err) {
    console.error('[KNOWLEDGE] CSV load error:', err.message);
    return [];
  }
}

/**
 * Get all clubs.
 */
function getAll() {
  if (clubs.length === 0) loadCsv();
  return clubs;
}

/**
 * Search clubs by keyword (matches club name, app, or modalities).
 */
function search(query) {
  try {
    if (clubs.length === 0) loadCsv();
    const q = (query || '').toLowerCase();
    if (!q) return clubs;
    return clubs.filter(function(c) {
      return (
        c.clube.toLowerCase().includes(q) ||
        c.app.toLowerCase().includes(q) ||
        c.modalidades.toLowerCase().includes(q) ||
        c.stakes.toLowerCase().includes(q)
      );
    });
  } catch (err) {
    console.error('[KNOWLEDGE] Search error:', err.message);
    return [];
  }
}

/**
 * Filter clubs by criteria.
 */
function filter(options) {
  try {
    if (clubs.length === 0) loadCsv();
    let result = clubs.slice();

    if (options.app) {
      const app = options.app.toLowerCase();
      result = result.filter(function(c) { return c.app.toLowerCase() === app; });
    }
    if (options.stakes) {
      const s = options.stakes.toLowerCase();
      result = result.filter(function(c) { return c.stakes.toLowerCase().includes(s); });
    }
    if (options.modalidade) {
      const m = options.modalidade.toLowerCase();
      result = result.filter(function(c) { return c.modalidades.toLowerCase().includes(m); });
    }
    if (options.min_rakeback) {
      const minRb = parseInt(options.min_rakeback, 10);
      result = result.filter(function(c) {
        const rb = parseInt(c.rakeback, 10);
        return !isNaN(rb) && rb >= minRb;
      });
    }
    if (options.min_traffic) {
      const minT = parseInt(options.min_traffic, 10);
      result = result.filter(function(c) { return c.traffic_stars >= minT; });
    }

    return result;
  } catch (err) {
    console.error('[KNOWLEDGE] Filter error:', err.message);
    return [];
  }
}

/**
 * Get club by club_id.
 */
function getById(clubId) {
  try {
    if (clubs.length === 0) loadCsv();
    return clubs.find(function(c) { return c.club_id === String(clubId); }) || null;
  } catch (err) {
    console.error('[KNOWLEDGE] getById error:', err.message);
    return null;
  }
}

/**
 * Calculate fish score for a club.
 * Higher score = more fish / softer game.
 * Factors: traffic, rakeback, modalities variety, stakes breadth.
 */
function fishScore(club) {
  try {
    let score = 0;

    // Traffic (0-25 points)
    score += Math.min(25, (club.traffic_stars || 0) * 5);

    // Rakeback (0-25 points)
    const rb = parseInt(club.rakeback, 10);
    if (!isNaN(rb)) {
      score += Math.min(25, Math.round(rb / 4));
    }

    // Modalities variety (0-25 points)
    const mods = [club.nlh, club.plo4, club.plo5, club.plo6, club.ofc, club.mtt, club.hu];
    const modCount = mods.filter(Boolean).length;
    score += Math.round((modCount / 7) * 25);

    // Stakes breadth (0-25 points)
    if (club.stakes && club.stakes.toLowerCase().includes('all')) {
      score += 25;
    } else if (club.stakes) {
      score += 15;
    }

    return Math.min(100, score);
  } catch (err) {
    return 0;
  }
}

/**
 * Recommend top clubs sorted by fish score.
 */
function recommend(options) {
  try {
    let filtered = filter(options || {});
    return filtered
      .map(function(c) {
        return Object.assign({}, c, { fish_score: fishScore(c) });
      })
      .sort(function(a, b) { return b.fish_score - a.fish_score; });
  } catch (err) {
    console.error('[KNOWLEDGE] Recommend error:', err.message);
    return [];
  }
}

module.exports = {
  loadCsv,
  getAll,
  search,
  filter,
  getById,
  fishScore,
  recommend,
};
