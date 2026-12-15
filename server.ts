import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  buildPilgrimSystemInstruction,
  validateAssistantRequest,
} from './src/utils/assistantLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-3.5-flash-lite';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/pilgrim-assistant', async (req: Request, res: Response) => {
    const validation = validateAssistantRequest(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({ error: validation.error });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim() || process.env.API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Pilgrim AI Assistant is currently unavailable because the server Gemini API key is not configured.',
      });
      return;
    }

    const { message, language, history, portalContext } = validation.data;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const contents = [
        ...history.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ];

      const stream = await ai.models.generateContentStream({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction: buildPilgrimSystemInstruction(language, portalContext),
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      let emittedChars = 0;
      for await (const chunk of stream) {
        const delta = chunk.text ?? '';
        if (delta) {
          emittedChars += delta.length;
          res.write(`data: ${JSON.stringify({ delta })}\n\n`);
        }
      }

      if (emittedChars === 0) {
        res.write(
          `data: ${JSON.stringify({
            error:
              'The AI assistant returned an empty reply. Please try asking your question again.',
          })}\n\n`,
        );
      } else {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      }
      res.end();
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 502;
      const safeStatus = status >= 400 && status < 600 ? status : 502;
      console.error('[pilgrim-assistant] Gemini request failed:', {
        status: safeStatus,
        message: err instanceof Error ? err.message : 'Unknown error',
      });

      const errorText =
        safeStatus === 429
          ? 'The AI assistant is receiving too many requests right now. Please wait a moment and retry.'
          : 'Unable to reach the Pilgrim AI Assistant service right now. Please try again or use our emergency helplines (112 / 108).';

      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: errorText })}\n\n`);
        res.end();
      } else {
        res.status(safeStatus).json({ error: errorText });
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexPath = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`OJAS 360 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
