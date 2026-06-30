const http = require('node:http');
const { createNotifierHandler } = require('./notifier');

function createServerApp({ sendTelegramMessage }) {
  return createNotifierHandler({ sendTelegramMessage });
}

function parseRequestBody(rawBody) {
  if (!rawBody) {
    return {};
  }

  return JSON.parse(rawBody);
}

function createHttpServer({ sendTelegramMessage }) {
  const app = createServerApp({ sendTelegramMessage });

  return http.createServer(async (req, res) => {
    if (req.url !== '/notify') {
      res.statusCode = 404;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error: 'not found' }));
      return;
    }

    let rawBody = '';
    for await (const chunk of req) {
      rawBody += chunk;
    }

    try {
      req.body = parseRequestBody(rawBody);
    } catch (error) {
      res.statusCode = 400;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error: 'invalid json' }));
      return;
    }

    await app(req, res);
  });
}

module.exports = { createServerApp, createHttpServer, parseRequestBody };
