const test = require('node:test');
const assert = require('node:assert/strict');

const { escapeHtml, formatNotificationMessage } = require('../src/telegram');

test('escapeHtml escapes html-sensitive characters', () => {
  assert.equal(escapeHtml('a & b < c > d'), 'a &amp; b &lt; c &gt; d');
});

test('formatNotificationMessage formats the telegram alert body', () => {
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
