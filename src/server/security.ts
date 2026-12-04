import type { Request, Response, NextFunction } from 'express';

const RATE_WINDOW_MS = 60_000;
const MAX_AI_REQUESTS_PER_WINDOW = 30;

interface RateEntry {
  timestamps: number[];
}

const ipHits = new Map<string, RateEntry>();

// Periodically prune stale IP entries to prevent unbounded memory growth
setInterval(() => {
  const cutoff = Date.now() - RATE_WINDOW_MS;
  for (const [ip, entry] of ipHits.entries()) {
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
    if (entry.timestamps.length === 0) {
      ipHits.delete(ip);
    }
  }
}, RATE_WINDOW_MS).unref();

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  // Allow iframe embedding in AI Studio preview while blocking unsafe object/base URIs
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self';"
  );
  next();
}

export function aiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  const entry = ipHits.get(clientIp) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

  if (entry.timestamps.length >= MAX_AI_REQUESTS_PER_WINDOW) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({
      error: `Rate limit reached. Please wait ${retryAfterSec} seconds before making another AI request.`,
    });
    return;
  }

  entry.timestamps.push(now);
  ipHits.set(clientIp, entry);
  next();
}

export function sanitizeText(value: string): string {
  // Strip ASCII control characters except newlines and tabs
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
}
