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

function getLevelIcon(level) {
  return ICONS[level] || ICONS.info;
}

function formatNotificationMessage({ project, level, message }) {
  const icon = getLevelIcon(level);
  const normalizedLevel = String(level || 'info').toUpperCase();

  return `${icon} <b>[${normalizedLevel}] ${escapeHtml(project)}</b>\n\n${escapeHtml(message)}`;
}

module.exports = {
  escapeHtml,
  formatNotificationMessage,
  getLevelIcon
};
