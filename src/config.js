function loadConfig(env = process.env) {
  const telegramBotToken = env.TELEGRAM_BOT_TOKEN;
  const telegramChatId = env.TELEGRAM_CHAT_ID;
  const portValue = env.PORT || '3000';
  const port = Number(portValue);

  if (!telegramBotToken || !telegramChatId || Number.isNaN(port)) {
    throw new Error('TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, and PORT are required');
  }

  return {
    telegramBotToken,
    telegramChatId,
    port
  };
}

module.exports = { loadConfig };
