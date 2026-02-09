#!/usr/bin/env node

/**
 * API Test Script
 * Starts the server briefly and tests core endpoints.
 */

const http = require('http');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

var PORT = parseInt(process.env.PORT || '3004', 10);
var BASE = 'http://localhost:' + PORT;
var passed = 0;
var failed = 0;
var token = null;
var apiKey = null;

function request(method, urlPath, body, headers) {
  return new Promise(function(resolve, reject) {
    try {
      var url = new URL(urlPath, BASE);
      var options = {
        method: method,
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers || {}),
        timeout: 5000,
      };

      var req = http.request(options, function(res) {
        var chunks = [];
        res.on('data', function(chunk) { chunks.push(chunk); });
        res.on('end', function() {
          try {
            var data = JSON.parse(Buffer.concat(chunks).toString());
            resolve({ status: res.statusCode, data: data, headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, data: Buffer.concat(chunks).toString(), headers: res.headers });
          }
        });
      });

      req.on('error', function(err) { reject(err); });
      req.on('timeout', function() { req.destroy(); reject(new Error('Timeout')); });

      if (body) {
        req.write(JSON.stringify(body));
      }
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

async function test(name, fn) {
  try {
    var result = await fn();
    if (result) {
      console.log('  PASS: ' + name);
      passed++;
    } else {
      console.log('  FAIL: ' + name);
      failed++;
    }
  } catch (err) {
    console.log('  FAIL: ' + name + ' — ' + err.message);
    failed++;
  }
}

async function runTests() {
  console.log('');
  console.log('=== Table Selection API — Test Suite ===');
  console.log('Testing against: ' + BASE);
  console.log('');

  // Wait for server to be ready
  console.log('Waiting for server...');
  var ready = false;
  for (var i = 0; i < 10; i++) {
    try {
      await request('GET', '/');
      ready = true;
      break;
    } catch (e) {
      await new Promise(function(r) { setTimeout(r, 500); });
    }
  }

  if (!ready) {
    console.log('Server not responding on port ' + PORT);
    console.log('Start the server first: npm start');
    process.exit(1);
  }

  console.log('Server is ready!');
  console.log('');

  // 1. Root endpoint
  console.log('[1] Root & Docs');
  await test('GET / returns welcome', async function() {
    var res = await request('GET', '/');
    return res.status === 200 && res.data.name && res.data.status === 'online';
  });

  await test('GET /api/v1/docs returns OpenAPI spec', async function() {
    var res = await request('GET', '/api/v1/docs');
    return res.status === 200 && res.data.openapi && res.data.paths;
  });

  await test('GET /api/v1/health returns healthy', async function() {
    var res = await request('GET', '/api/v1/health');
    return res.status === 200 && res.data.status === 'healthy';
  });

  // 2. Auth
  console.log('');
  console.log('[2] Authentication');
  await test('POST /api/v1/auth/register creates account', async function() {
    var email = 'test-' + Date.now() + '@example.com';
    var res = await request('POST', '/api/v1/auth/register', { email: email, password: 'test123', name: 'Test' });
    if (res.status === 201 && res.data.token) {
      token = res.data.token;
      return true;
    }
    return false;
  });

  await test('POST /api/v1/auth/register rejects duplicate', async function() {
    var res = await request('POST', '/api/v1/auth/register', { email: 'dup@test.com', password: 'test123', name: 'Dup' });
    var res2 = await request('POST', '/api/v1/auth/register', { email: 'dup@test.com', password: 'test123', name: 'Dup' });
    return res2.status === 409;
  });

  await test('POST /api/v1/auth/api-keys generates key', async function() {
    if (!token) return false;
    var res = await request('POST', '/api/v1/auth/api-keys', { name: 'test-key' }, { Authorization: 'Bearer ' + token });
    if (res.status === 201 && res.data.key) {
      apiKey = res.data.key;
      return true;
    }
    return false;
  });

  await test('GET /api/v1/auth/api-keys lists keys', async function() {
    if (!token) return false;
    var res = await request('GET', '/api/v1/auth/api-keys', null, { Authorization: 'Bearer ' + token });
    return res.status === 200 && res.data.api_keys;
  });

  // 3. Tables
  console.log('');
  console.log('[3] Tables');
  await test('GET /api/v1/tables requires auth', async function() {
    var res = await request('GET', '/api/v1/tables');
    return res.status === 401;
  });

  await test('GET /api/v1/tables returns tables with API key', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/tables', null, { 'x-api-key': apiKey });
    return res.status === 200 && Array.isArray(res.data.tables);
  });

  await test('GET /api/v1/tables supports filters', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/tables?app=PPPoker&limit=5', null, { 'x-api-key': apiKey });
    return res.status === 200 && res.data.tables.every(function(t) { return t.app === 'PPPoker'; });
  });

  await test('GET /api/v1/tables/best returns ranked tables', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/tables/best?limit=5', null, { 'x-api-key': apiKey });
    return res.status === 200 && Array.isArray(res.data.tables);
  });

  await test('GET /api/v1/tables/:id returns 404 for missing', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/tables/nonexistent', null, { 'x-api-key': apiKey });
    return res.status === 404;
  });

  // 4. Analytics
  console.log('');
  console.log('[4] Analytics');
  await test('GET /api/v1/analytics/clubs returns data', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/analytics/clubs', null, { 'x-api-key': apiKey });
    return res.status === 200 && res.data.clubs;
  });

  await test('GET /api/v1/analytics/apps returns data', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/analytics/apps', null, { 'x-api-key': apiKey });
    return res.status === 200 && res.data.apps;
  });

  await test('GET /api/v1/analytics/trends returns data', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/analytics/trends', null, { 'x-api-key': apiKey });
    return res.status === 200;
  });

  // 5. Rate limit headers
  console.log('');
  console.log('[5] Rate Limiting');
  await test('Rate limit headers present', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/tables?limit=1', null, { 'x-api-key': apiKey });
    return res.headers['x-ratelimit-limit'] && res.headers['x-ratelimit-remaining'];
  });

  // 6. Webhooks
  console.log('');
  console.log('[6] Webhooks');
  await test('POST /api/v1/webhooks registers hook', async function() {
    if (!apiKey) return false;
    var res = await request('POST', '/api/v1/webhooks', {
      url: 'https://example.com/hook',
      events: ['table.new_fish'],
    }, { 'x-api-key': apiKey });
    return res.status === 201 && res.data.id;
  });

  await test('GET /api/v1/webhooks lists hooks', async function() {
    if (!apiKey) return false;
    var res = await request('GET', '/api/v1/webhooks', null, { 'x-api-key': apiKey });
    return res.status === 200 && res.data.webhooks;
  });

  // 7. 404
  console.log('');
  console.log('[7] Error Handling');
  await test('Unknown endpoint returns 404', async function() {
    var res = await request('GET', '/api/v1/nonexistent');
    return res.status === 404 && res.data.error;
  });

  // Summary
  console.log('');
  console.log('='.repeat(40));
  console.log('Tests: ' + (passed + failed) + ' | Passed: ' + passed + ' | Failed: ' + failed);
  console.log('='.repeat(40));

  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(function(err) {
  console.error('Test runner error:', err.message);
  process.exit(1);
});
