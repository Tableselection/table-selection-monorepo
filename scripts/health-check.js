const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('=== Table Selection Light — Health Check ===\n');
let ok = true;

// Check server.js syntax
try {
  execSync('node -c server.js', { cwd: path.join(__dirname, '..') });
  console.log('  ✅ server.js syntax OK');
} catch (e) {
  console.log('  ❌ server.js syntax ERROR');
  ok = false;
}

// Check src files
for (const f of ['src/database.js', 'src/auth.js']) {
  try {
    execSync(`node -c ${f}`, { cwd: path.join(__dirname, '..') });
    console.log(`  ✅ ${f} syntax OK`);
  } catch (e) {
    console.log(`  ❌ ${f} syntax ERROR`);
    ok = false;
  }
}

// Check CSV
const csvPath = path.join(__dirname, '..', 'data', 'jogos.csv');
if (fs.existsSync(csvPath)) {
  const lines = fs.readFileSync(csvPath, 'utf-8').split('\n').filter(l => l.trim());
  console.log(`  ✅ jogos.csv: ${lines.length - 1} clubes`);
} else {
  console.log('  ❌ jogos.csv not found');
  ok = false;
}

console.log(ok ? '\n✅ All checks passed!' : '\n❌ Some checks failed!');
process.exit(ok ? 0 : 1);
