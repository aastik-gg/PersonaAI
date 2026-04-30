const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { z } = require('zod');

const { PERSONAS } = require('./personas');
const { chat } = require('./services/chat');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const ChatRequestSchema = z.object({
  personaId: z.enum(['anshuman', 'abhimanyu', 'kshitij']),
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(30),
});

function createServer() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
      credentials: false,
    }),
  );
  app.use(express.json({ limit: '256kb' }));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.get('/api/personas', (_req, res) => {
    res.json({
      personas: Object.values(PERSONAS).map((p) => ({
        id: p.id,
        name: p.name,
        tagline: p.tagline,
        suggestionChips: p.suggestionChips,
      })),
    });
  });

  app.post('/api/chat', async (req, res) => {
    const parsed = ChatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid request. Please try again.',
        details: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })),
      });
    }

    const persona = PERSONAS[parsed.data.personaId];
    if (!persona) {
      return res.status(400).json({ error: 'Unknown persona.' });
    }

    try {
      const reply = await chat({
        personaSystemPrompt: persona.systemPrompt,
        messages: parsed.data.messages,
      });
      return res.json({ reply });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      const msg = err instanceof Error ? err.message : '';
      const missingEnvMatch = msg.match(/Missing env var:\s*([A-Z0-9_]+)/);

      if (missingEnvMatch) {
        return res.status(500).json({
          error: `Missing Gemini API configuration. Please set ${missingEnvMatch[1]} in backend/.env and restart the backend.`,
        });
      }

      return res.status(500).json({
        error:
          'Sorry — I could not reach the AI service right now (Gemini). Please check your GEMINI_API_KEY / GEMINI_MODEL and try again.',
      });
    }
  });

  return app;
}

module.exports = { createServer };

