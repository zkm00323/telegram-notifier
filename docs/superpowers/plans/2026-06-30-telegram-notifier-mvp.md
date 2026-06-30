# telegram-notifier MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimal HTTP service that accepts `POST /notify` and forwards formatted Telegram alerts.

**Architecture:** Keep the service dependency-free so it runs in the bundled Node 24 runtime without package installs. Split message formatting, payload validation, Telegram delivery, and HTTP handling into small modules so each behavior can be tested in isolation.

**Tech Stack:** Node.js 24, built-in `http`, built-in `fetch`, built-in `node:test`, plain CommonJS JavaScript.

---

### Task 1: Define the notification formatting and validation contract

**Files:**
- Create: `src/telegram.js`
- Create: `src/notifier.js`
- Test: `tests/telegram.test.js`
- Test: `tests/notifier.test.js`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { formatNotificationMessage } = require('../src/telegram');

test('formats a Telegram message with level icon and escaped content', () => {
  const text = formatNotificationMessage({
    project: 'llm-gateway',
    level: 'error',
    message: 'Relay A <timeout> & Relay B'
  });

  assert.equal(
    text,
    '❌ <b>[ERROR] llm-gateway</b>\n\nRelay A &lt;timeout&gt; &amp; Relay B'
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/telegram.test.js`
Expected: FAIL because `src/telegram.js` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

```js
const ICONS = {
  critical: '🚨',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️'
};

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function formatNotificationMessage({ project, level, message }) {
  const icon = ICONS[level] || ICONS.info;
  return `${icon} <b>[${level.toUpperCase()}] ${escapeHtml(project)}</b>\n\n${escapeHtml(message)}`;
}

module.exports = { escapeHtml, formatNotificationMessage };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/telegram.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/telegram.js tests/telegram.test.js package.json docs/superpowers/plans/2026-06-30-telegram-notifier-mvp.md
git commit -m "feat: add telegram formatting contract"
```

### Task 2: Implement request validation and handler behavior

**Files:**
- Create: `src/notifier.js`
- Test: `tests/notifier.test.js`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createNotifierHandler } = require('../src/notifier');

function createMockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    write(chunk) {
      this.body += chunk;
    },
    end(chunk = '') {
      this.body += chunk;
    }
  };
}

test('rejects a missing project', async () => {
  const res = createMockResponse();
  const handler = createNotifierHandler({ sendTelegramMessage: async () => {} });

  await handler(
    { method: 'POST', body: { level: 'error', message: 'boom' } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.match(res.body, /project, level, message are required/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/notifier.test.js`
Expected: FAIL because `src/notifier.js` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

```js
const { formatNotificationMessage } = require('./telegram');

const ALLOWED_LEVELS = new Set(['critical', 'error', 'warning', 'info']);

function validatePayload(body) {
  if (!body || typeof body !== 'object') {
    return 'project, level, message are required';
  }

  const { project, level, message } = body;
  if (!project || !level || !message) {
    return 'project, level, message are required';
  }
  if (!ALLOWED_LEVELS.has(level)) {
    return 'invalid level';
  }
  return null;
}

function createNotifierHandler({ sendTelegramMessage }) {
  return async function handler(req, res) {
    const error = validatePayload(req.body);
    if (error) {
      res.statusCode = 400;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error }));
      return;
    }

    const text = formatNotificationMessage(req.body);
    await sendTelegramMessage(text);
    res.statusCode = 200;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: true }));
  };
}

module.exports = { createNotifierHandler, validatePayload };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/notifier.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/notifier.js tests/notifier.test.js src/telegram.js
git commit -m "feat: validate notify requests"
```

### Task 3: Wire Telegram delivery into the HTTP server

**Files:**
- Create: `src/telegram-api.js`
- Create: `src/server.js`
- Create: `src/index.js`
- Test: `tests/server.test.js`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createServerApp } = require('../src/server');

test('sends the formatted message to Telegram and returns ok', async () => {
  const calls = [];
  const app = createServerApp({
    sendTelegramMessage: async (text) => {
      calls.push(text);
    }
  });

  const res = {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    end(chunk = '') {
      this.body += chunk;
    }
  };

  await app(
    { method: 'POST', body: { project: 'axg', level: 'warning', message: 'disk almost full' } },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).ok, true);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /\[WARNING\] axg/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/server.test.js`
Expected: FAIL because `src/server.js` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

```js
const http = require('node:http');
const { createNotifierHandler } = require('./notifier');

function createServerApp({ sendTelegramMessage }) {
  return createNotifierHandler({ sendTelegramMessage });
}

function createHttpServer({ sendTelegramMessage }) {
  const app = createServerApp({ sendTelegramMessage });
  return http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    req.body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
    await app(req, res);
  });
}

module.exports = { createServerApp, createHttpServer };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/server.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/server.js src/index.js src/telegram-api.js tests/server.test.js
git commit -m "feat: wire telegram http server"
```

### Task 4: Add startup wiring, config loading, and end-to-end verification

**Files:**
- Create: `src/config.js`
- Create: `src/index.js`
- Modify: `package.json`
- Test: `tests/config.test.js`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig } = require('../src/config');

test('loads required telegram config from env', () => {
  const config = loadConfig({
    TELEGRAM_BOT_TOKEN: 'token',
    TELEGRAM_CHAT_ID: 'chat',
    PORT: '3000'
  });

  assert.equal(config.telegramBotToken, 'token');
  assert.equal(config.telegramChatId, 'chat');
  assert.equal(config.port, 3000);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/config.test.js`
Expected: FAIL because `src/config.js` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

```js
function loadConfig(env = process.env) {
  const telegramBotToken = env.TELEGRAM_BOT_TOKEN;
  const telegramChatId = env.TELEGRAM_CHAT_ID;
  const port = Number(env.PORT || 3000);

  if (!telegramBotToken || !telegramChatId || Number.isNaN(port)) {
    throw new Error('TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, and PORT are required');
  }

  return { telegramBotToken, telegramChatId, port };
}

module.exports = { loadConfig };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/config.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/config.js tests/config.test.js package.json src/index.js
git commit -m "feat: add config and startup wiring"
```
