const { loadConfig } = require('./config');
const { createHttpServer } = require('./server');
const { sendTelegramMessage } = require('./telegram-api');

function createTelegramSender(config) {
  return async function notify(text) {
    return sendTelegramMessage({
      botToken: config.telegramBotToken,
      chatId: config.telegramChatId,
      text
    });
  };
}

function main() {
  const config = loadConfig();
  const server = createHttpServer({
    sendTelegramMessage: createTelegramSender(config)
  });

  server.listen(config.port, () => {
    console.log(`telegram-notifier listening on port ${config.port}`);
  });

  return server;
}

if (require.main === module) {
  main();
}

module.exports = { main, createTelegramSender };
