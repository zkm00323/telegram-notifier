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

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function createNotifierHandler({ sendTelegramMessage }) {
  if (typeof sendTelegramMessage !== 'function') {
    throw new Error('sendTelegramMessage is required');
  }

  return async function handler(req, res) {
    if (req.method && req.method !== 'POST') {
      sendJson(res, 405, { ok: false, error: 'method not allowed' });
      return;
    }

    const error = validatePayload(req.body);
    if (error) {
      sendJson(res, 400, { ok: false, error });
      return;
    }

    try {
      const text = formatNotificationMessage(req.body);
      await sendTelegramMessage(text, req.body);
      sendJson(res, 200, { ok: true });
    } catch (cause) {
      // Telegram 回的錯誤說明(例如 401 Unauthorized、400 chat not found);不含金鑰
      const net = cause && cause.cause ? `${cause.cause.code || ''} ${cause.cause.message || ''}` : '';
      console.error('telegram_send_failed', String((cause && (cause.detail || cause.message)) || cause).slice(0, 500), net.slice(0, 300));
      sendJson(res, 500, { ok: false, error: 'telegram_send_failed' });
    }
  };
}

module.exports = {
  createNotifierHandler,
  validatePayload,
  sendJson
};
