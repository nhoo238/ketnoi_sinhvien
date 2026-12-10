
const formatMessage = (level, message, metadata = {}) => {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    metadata
  });
};

const logger = {
  info(message, metadata) {
    console.log(formatMessage('INFO', message, metadata));
  },

  warn(message, metadata) {
    console.warn(formatMessage('WARN', message, metadata));
  },

  error(message, metadata) {
    console.error(formatMessage('ERROR', message, metadata));
  }
};

module.exports = logger;
