#!/usr/bin/env node

/**
 * Generate API Key CLI
 * Usage: node scripts/generate-api-key.js <email> <key-name>
 *
 * Creates user if not exists, generates API key, prints it.
 */

const path = require('path');

// Load env from project root
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function main() {
  try {
    var args = process.argv.slice(2);

    if (args.length < 2) {
      console.log('');
      console.log('Usage: node scripts/generate-api-key.js <email> <key-name>');
      console.log('');
      console.log('Examples:');
      console.log('  node scripts/generate-api-key.js dev@example.com my-app');
      console.log('  node scripts/generate-api-key.js admin@poker.com production');
      console.log('');
      process.exit(1);
    }

    var email = args[0];
    var keyName = args[1];

    var db = require(path.join(__dirname, '..', 'src', 'database'));
    var auth = require(path.join(__dirname, '..', 'src', 'auth'));

    await db.init();

    // Check if user exists, create if not
    var user = db.get('SELECT * FROM api_users WHERE email = ?', [email]);

    if (!user) {
      console.log('User not found. Creating new user: ' + email);
      var { v4: uuidv4 } = require('uuid');
      var userId = uuidv4();
      var passwordHash = auth.hashPassword('changeme123');

      db.run(
        'INSERT INTO api_users (id, email, password_hash, name, plan) VALUES (?, ?, ?, ?, ?)',
        [userId, email, passwordHash, email.split('@')[0], 'free']
      );

      user = db.get('SELECT * FROM api_users WHERE id = ?', [userId]);
      console.log('User created with ID: ' + userId);
      console.log('Default password: changeme123 (change via API)');
    } else {
      console.log('Found existing user: ' + email + ' (plan: ' + user.plan + ')');
    }

    // Generate API key
    var apiKey = auth.generateApiKey(user.id, keyName, ['tables:read', 'analytics:read', 'webhooks:write']);

    console.log('');
    console.log('='.repeat(55));
    console.log('  API Key Generated');
    console.log('='.repeat(55));
    console.log('');
    console.log('  Key ID:     ' + apiKey.id);
    console.log('  Key Name:   ' + apiKey.name);
    console.log('  API Key:    ' + apiKey.key);
    console.log('  Rate Limit: ' + apiKey.rate_limit + ' req/min');
    console.log('  Scopes:     ' + apiKey.scopes.join(', '));
    console.log('');
    console.log('  Use as header:');
    console.log('    x-api-key: ' + apiKey.key);
    console.log('  Or:');
    console.log('    Authorization: Bearer ' + apiKey.key);
    console.log('');
    console.log('='.repeat(55));

    process.exit(0);
  } catch (err) {
    console.error('Error: ' + err.message);
    process.exit(1);
  }
}

main();
