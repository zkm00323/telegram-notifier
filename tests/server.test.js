const test = require('node:test');
const assert = require('node:assert/strict');

const { createServerApp } = require('../src/server');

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

test('sends the formatted message to Telegram and returns ok', async () => {
  const calls = [];
  const app = createServerApp({
    sendTelegramMessage: async (text) => {
      calls.push(text);
    }
  });

  const res = createMockResponse();

  await app(
    { method: 'POST', body: { project: 'axg', level: 'warning', message: 'disk almost full' } },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).ok, true);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /\[WARNING\] axg/);
});
