// ===================================================
// HEALTH CHECK — Table Selection Mobile
// Syntax check + data validation
// ===================================================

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

console.log('\n  Table Selection Mobile - Health Check');
console.log('  ======================================\n');

// Syntax checks
check('server.js syntax', function () { syntaxCheck('server.js'); });
check('config.js syntax', function () { syntaxCheck('config.js'); });
check('src/database.js syntax', function () { syntaxCheck('src/database.js'); });
check('src/auth.js syntax', function () { syntaxCheck('src/auth.js'); });
check('src/event-bus.js syntax', function () { syntaxCheck('src/event-bus.js'); });
check('src/agent.js syntax', function () { syntaxCheck('src/agent.js'); });
check('src/master-agent.js syntax', function () { syntaxCheck('src/master-agent.js'); });
check('src/push-notifications.js syntax', function () { syntaxCheck('src/push-notifications.js'); });
check('src/knowledge.js syntax', function () { syntaxCheck('src/knowledge.js'); });

// Data files
check('data/jogos.csv exists', function () {
  var csvPath = path.join(root, 'data', 'jogos.csv');
  if (!fs.existsSync(csvPath)) throw new Error('jogos.csv not found');
  var stats = fs.statSync(csvPath);
  if (stats.size < 100) throw new Error('jogos.csv is too small (' + stats.size + ' bytes)');
});

// Package.json check
check('package.json valid', function () {
  var pkgPath = path.join(root, 'package.json');
  var pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  if (pkg.name !== 'table-selection-mobile') throw new Error('Wrong package name: ' + pkg.name);
  if (!pkg.dependencies['sql.js']) throw new Error('sql.js dependency missing');
  if (!pkg.dependencies['web-push']) throw new Error('web-push dependency missing');
});

// .env.example check
check('.env.example exists', function () {
  var envPath = path.join(root, '.env.example');
  if (!fs.existsSync(envPath)) throw new Error('.env.example not found');
  var content = fs.readFileSync(envPath, 'utf-8');
  if (!content.includes('3005')) throw new Error('.env.example missing PORT=3005');
  if (!content.includes('VAPID')) throw new Error('.env.example missing VAPID config');
});

// Results
console.log('\n  Results: ' + passed + ' passed, ' + failed + ' failed');

if (errors.length > 0) {
  console.log('\n  Errors:');
  errors.forEach(function (e) { console.log('    - ' + e); });
}

console.log('');
process.exit(failed > 0 ? 1 : 0);
