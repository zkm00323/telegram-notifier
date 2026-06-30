const test = require('node:test');
const assert = require('node:assert/strict');

const { createNotifierHandler, validatePayload } = require('../src/notifier');

function createMockResponse() {
  return {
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
}

test('validatePayload rejects missing fields', () => {
  assert.equal(validatePayload({ level: 'error', message: 'boom' }), 'project, level, message are required');
});

test('validatePayload rejects unsupported levels', () => {
  assert.equal(validatePayload({ project: 'x', level: 'debug', message: 'boom' }), 'invalid level');
});

test('handler returns 400 for missing project', async () => {
  const res = createMockResponse();
  const handler = createNotifierHandler({ sendTelegramMessage: async () => {} });

  await handler(
    { method: 'POST', body: { level: 'error', message: 'boom' } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.deepEqual(JSON.parse(res.body), {
    ok: false,
    error: 'project, level, message are required'
  });
});

test('handler returns 500 when Telegram delivery fails', async () => {
  const res = createMockResponse();
  const handler = createNotifierHandler({
    sendTelegramMessage: async () => {
      throw new Error('telegram_send_failed');
    }
  });

  await handler(
    { method: 'POST', body: { project: 'axg', level: 'warning', message: 'boom' } },
    res
  );

  assert.equal(res.statusCode, 500);
  assert.deepEqual(JSON.parse(res.body), {
    ok: false,
    error: 'telegram_send_failed'
  });
});
