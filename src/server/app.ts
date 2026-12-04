import express from 'express';
import { aiRouter } from './routes.ts';
import { securityHeaders } from './security.ts';

export function createApiApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    const keyConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      status: 'ok',
      aiConfigured: keyConfigured,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/ai', aiRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(
    (
      err: Error & { status?: number; type?: string },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (err.type === 'entity.too.large') {
        res.status(413).json({ error: 'Request payload is too large.' });
        return;
      }
      if (err instanceof SyntaxError) {
        res.status(400).json({ error: 'Malformed JSON request body.' });
        return;
      }
      res.status(err.status || 500).json({ error: 'An unexpected server error occurred.' });
    }
  );

  return app;
}
