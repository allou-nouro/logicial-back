const createApp = require('./app');
const path = require('path');

const PORT = process.env.PORT || 3001;

const userDataPath = process.env.USER_DATA_PATH || path.join(require('os').homedir(), '.supermarket-data');

const app = createApp(userDataPath);

const server = app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  console.log('Shutting down backend...');
  app.close();
  server.close(() => process.exit(0));
});

process.on('SIGTERM', () => {
  app.close();
  server.close(() => process.exit(0));
});
