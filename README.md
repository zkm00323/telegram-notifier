# telegram-notifier

一個極簡的 Telegram 訊息提示服務。

它提供一個 `POST /notify` HTTP API，讓其他專案可以把告警、錯誤或提醒送進 Telegram 群組或頻道。

## 功能

- `POST /notify`
- 驗證 `project`、`level`、`message`
- `level` 對應 Telegram icon
- 將訊息轉成 Telegram HTML 格式
- 透過 Telegram Bot API 發送訊息

## 執行環境

- Node.js 24+
- 不需要額外 npm 套件

## 快速開始

1. 建立 `.env`
2. 填入 Telegram Bot Token、Chat ID 與埠號
3. 啟動服務

```bash
npm start
```

開發時也可以直接跑：

```bash
npm run dev
```

## API

### `POST /notify`

Request body:

```json
{
  "project": "llm-gateway",
  "level": "error",
  "message": "Relay A timeout"
}
```

支援的 `level`：

- `critical`
- `error`
- `warning`
- `info`

成功回應：

```json
{
  "ok": true
}
```

驗證失敗會回傳 `400`。
Telegram 發送失敗會回傳 `500`。

## `.env` 需要的內容

請建立 `.env`，內容如下：

```env
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
PORT=3000
```

### `TELEGRAM_BOT_TOKEN`

Telegram Bot 的 token，從 BotFather 取得。

### `TELEGRAM_CHAT_ID`

要接收訊息的 chat id，可以是群組、頻道或私訊聊天室的 id。

### `PORT`

服務監聽的 port，預設是 `3000`，可不填。

## 一鍵啟動

如果你用 VS Code，可以直接用 `.vscode/launch.json` 的 `Launch telegram-notifier` 設定啟動。

它會直接執行 `src/index.js`，並從 workspace 根目錄讀 `.env`。

## 測試

```bash
npm test
```

如果你是在 `cmd.exe` 測試遠端服務，可直接用這一行：

```cmd
curl.exe -X POST "https://zkm00323-telegram-notifier.zeabur.app/notify" -H "Content-Type: application/json" -d "{\"project\":\"llm-gateway\",\"level\":\"error\",\"message\":\"Relay A timeout\"}"
```
