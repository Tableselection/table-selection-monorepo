// ═══════════════════════════════════════════════════════
// HEALTH CHECK — Table Selection Enterprise
// Syntax check + data validation for all .js files
// ═══════════════════════════════════════════════════════

var execSync = require('child_process').execSync;
var path = require('path');
var fs = require('fs');

var root = path.join(__dirname, '..');
var passed = 0;
var failed = 0;
var errors = [];

function check(label, fn) {
  try {
    fn();
    console.log('  [PASS] ' + label);
    passed++;
  } catch (err) {
    console.log('  [FAIL] ' + label + ' - ' + err.message);
    errors.push(label + ': ' + err.message);
    failed++;
  }
}

function syntaxCheck(filePath) {
  var fullPath = path.join(root, filePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error('File not found: ' + filePath);
  }
  execSync('node -c "' + fullPath.replace(/\\/g, '\\\\') + '"', { stdio: 'pipe' });
}

console.log('\n  Table Selection Enterprise - Health Check');
console.log('  ==========================================\n');

// Root JS files
check('server.js syntax', function () { syntaxCheck('server.js'); });
check('config.js syntax', function () { syntaxCheck('config.js'); });

// src/ JS files
check('src/database.js syntax', function () { syntaxCheck('src/database.js'); });
check('src/auth.js syntax', function () { syntaxCheck('src/auth.js'); });
check('src/event-bus.js syntax', function () { syntaxCheck('src/event-bus.js'); });
check('src/agent.js syntax', function () { syntaxCheck('src/agent.js'); });
check('src/master-agent.js syntax', function () { syntaxCheck('src/master-agent.js'); });
check('src/knowledge.js syntax', function () { syntaxCheck('src/knowledge.js'); });
check('src/follow-up.js syntax', function () { syntaxCheck('src/follow-up.js'); });
check('src/marketing-engine.js syntax', function () { syntaxCheck('src/marketing-engine.js'); });
check('src/content-calendar.js syntax', function () { syntaxCheck('src/content-calendar.js'); });
check('src/team-manager.js syntax', function () { syntaxCheck('src/team-manager.js'); });
check('src/saas-routes.js syntax', function () { syntaxCheck('src/saas-routes.js'); });

// Health check script itself
check('scripts/health-check.js syntax', function () { syntaxCheck('scripts/health-check.js'); });

// Data files
check('data/jogos.csv exists', function () {
  var csvPath = path.join(root, 'data', 'jogos.csv');
  if (!fs.existsSync(csvPath)) throw new Error('jogos.csv not found');
  var stats = fs.statSync(csvPath);
  if (stats.size < 100) throw new Error('jogos.csv is too small (' + stats.size + ' bytes)');
});

check('data/conhecimento.md exists', function () {
  var mdPath = path.join(root, 'data', 'conhecimento.md');
  if (!fs.existsSync(mdPath)) throw new Error('conhecimento.md not found');
});

// Package.json check
check('package.json valid', function () {
  var pkgPath = path.join(root, 'package.json');
  var pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  if (pkg.name !== 'table-selection-enterprise') throw new Error('Wrong package name: ' + pkg.name);
  if (!pkg.dependencies['sql.js']) throw new Error('sql.js dependency missing');
  if (!pkg.dependencies['@anthropic-ai/sdk']) throw new Error('@anthropic-ai/sdk dependency missing');
  if (!pkg.dependencies['stripe']) throw new Error('stripe dependency missing');
  if (!pkg.dependencies['jsonwebtoken']) throw new Error('jsonwebtoken dependency missing');
});

// .env.example check
check('.env.example exists', function () {
  var envPath = path.join(root, '.env.example');
  if (!fs.existsSync(envPath)) throw new Error('.env.example not found');
  var content = fs.readFileSync(envPath, 'utf-8');
  if (!content.includes('3003')) throw new Error('.env.example missing PORT=3003');
  if (!content.includes('STRIPE')) throw new Error('.env.example missing STRIPE config');
  if (!content.includes('ORG_NAME')) throw new Error('.env.example missing ORG_NAME');
  if (!content.includes('WHITE_LABEL_ENABLED')) throw new Error('.env.example missing WHITE_LABEL_ENABLED');
  if (!content.includes('TEAM_MAX_MEMBERS')) throw new Error('.env.example missing TEAM_MAX_MEMBERS');
});

// Results
console.log('\n  Results: ' + passed + ' passed, ' + failed + ' failed');

if (errors.length > 0) {
  console.log('\n  Errors:');
  errors.forEach(function (e) { console.log('    - ' + e); });
}

console.log('');
process.exit(failed > 0 ? 1 : 0);
