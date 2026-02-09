#!/usr/bin/env node

/**
 * Health Check Script
 * Syntax checks all .js files, verifies package.json, checks data files.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
let errors = 0;
let checks = 0;

function check(label, fn) {
  checks++;
  try {
    const result = fn();
    if (result === false) {
      console.log('  FAIL: ' + label);
      errors++;
    } else {
      console.log('  OK:   ' + label);
    }
  } catch (err) {
    console.log('  FAIL: ' + label + ' — ' + err.message);
    errors++;
  }
}

console.log('');
console.log('=== Table Selection API — Health Check ===');
console.log('');

// 1. Check package.json
console.log('[1] Package.json');
check('package.json exists', function() {
  return fs.existsSync(path.join(ROOT, 'package.json'));
});
check('package.json is valid JSON', function() {
  var content = fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8');
  JSON.parse(content);
  return true;
});
check('package.json has dependencies', function() {
  var pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  return pkg.dependencies && Object.keys(pkg.dependencies).length > 0;
});

// 2. Syntax check all .js files
console.log('');
console.log('[2] JavaScript Syntax');

function findJsFiles(dir) {
  var results = [];
  try {
    var items = fs.readdirSync(dir);
    for (var i = 0; i < items.length; i++) {
      var full = path.join(dir, items[i]);
      if (items[i] === 'node_modules' || items[i] === '.git') continue;
      try {
        var stat = fs.statSync(full);
        if (stat.isDirectory()) {
          results = results.concat(findJsFiles(full));
        } else if (items[i].endsWith('.js')) {
          results.push(full);
        }
      } catch (e) {
        // Skip inaccessible files
      }
    }
  } catch (e) {
    // Skip inaccessible directories
  }
  return results;
}

var jsFiles = findJsFiles(ROOT);
for (var i = 0; i < jsFiles.length; i++) {
  var file = jsFiles[i];
  var rel = path.relative(ROOT, file);
  check('syntax: ' + rel, function() {
    try {
      execSync('node -c "' + file + '"', { stdio: 'pipe' });
      return true;
    } catch (e) {
      return false;
    }
  });
}

// 3. Check data files
console.log('');
console.log('[3] Data Files');

check('data/jogos.csv exists', function() {
  return fs.existsSync(path.join(ROOT, 'data', 'jogos.csv'));
});

check('data/jogos.csv has content', function() {
  var content = fs.readFileSync(path.join(ROOT, 'data', 'jogos.csv'), 'utf-8');
  var lines = content.trim().split('\n');
  return lines.length > 1;
});

check('data/jogos.csv has expected headers', function() {
  var content = fs.readFileSync(path.join(ROOT, 'data', 'jogos.csv'), 'utf-8');
  var header = content.split('\n')[0];
  return header.includes('app') && header.includes('clube') && header.includes('club_id');
});

// 4. Check .env.example
console.log('');
console.log('[4] Configuration');

check('.env.example exists', function() {
  return fs.existsSync(path.join(ROOT, '.env.example'));
});

check('config.js exists', function() {
  return fs.existsSync(path.join(ROOT, 'config.js'));
});

// Summary
console.log('');
console.log('='.repeat(40));
console.log('Checks: ' + checks + ' | Passed: ' + (checks - errors) + ' | Failed: ' + errors);
console.log('='.repeat(40));

if (errors > 0) {
  console.log('');
  console.log('Some checks failed!');
  process.exit(1);
} else {
  console.log('');
  console.log('All checks passed!');
  process.exit(0);
}
