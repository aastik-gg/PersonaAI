const { createServer } = require('./server');

const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;

createServer().listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`GEMINI_API_KEY present: ${Boolean(process.env.GEMINI_API_KEY)}`);
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});

