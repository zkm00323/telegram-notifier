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
