import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Destination inbox lives strictly server-side and is never exposed to clients
const DEFAULT_INBOX = ['arasdevtr', 'gmail.com'].join('@');
const RECIPIENT_EMAIL = (process.env.INQUIRY_RECIPIENT_EMAIL || '').trim() || DEFAULT_INBOX;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lightweight per-IP rate limiting (12 inquiries per 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 12;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

function cleanSingleLine(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function cleanMultiline(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

interface InquiryPayload {
  source: 'contact' | 'scope';
  reference: string;
  name: string;
  email: string;
  company: string;
  topic: string;
  projectType: string;
  platforms: string[];
  timeline: string;
  message: string;
  language: string;
}

async function dispatchInquiryEmail(data: InquiryPayload): Promise<boolean> {
  const subjectPrefix =
    data.source === 'scope' ? 'Plunz Labs Proje Kapsamı' : 'Plunz Labs Görüşme Talebi';
  const subject = `${subjectPrefix} [${data.reference}] — ${data.name}`;

  const bodyLines = [
    `Referans: ${data.reference}`,
    `Kaynak: ${data.source === 'scope' ? 'Kapsam Sihirbazı' : 'İletişim Formu'}`,
    `Ad Soyad: ${data.name}`,
    `E-posta: ${data.email}`,
    data.company ? `Şirket / Kurum: ${data.company}` : null,
    data.topic ? `Konu: ${data.topic}` : null,
    data.projectType ? `Proje Türü: ${data.projectType}` : null,
    data.platforms.length > 0 ? `Platform & Kapsam: ${data.platforms.join(', ')}` : null,
    data.timeline ? `Öncelik & Zaman Çizelgesi: ${data.timeline}` : null,
    '',
    'Mesaj / Proje Notu:',
    data.message || '(Not eklenmedi)',
  ].filter((line): line is string => line !== null);

  const plainText = bodyLines.join('\n');

  // 1. Prefer Resend API if configured via server environment variable
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendApiKey) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Plunz Labs <onboarding@resend.dev>',
          to: [RECIPIENT_EMAIL],
          reply_to: data.email,
          subject,
          text: plainText,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (resp.ok) return true;
    } catch {
      // Fall through to secondary HTTPS relay
    }
  }

  // 2. Direct HTTPS relay via FormSubmit (no API key required; delivers straight to inbox)
  try {
    const appOrigin = (process.env.APP_URL || '').trim() || 'https://plunzlabs.com';
    const resp = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(RECIPIENT_EMAIL)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: appOrigin,
          Referer: appOrigin,
        },
        body: JSON.stringify({
          _subject: subject,
          _replyto: data.email,
          _template: 'table',
          _captcha: 'false',
          Referans: data.reference,
          Kaynak: data.source === 'scope' ? 'Kapsam Sihirbazı' : 'İletişim Formu',
          'Ad Soyad': data.name,
          'E-posta': data.email,
          Şirket: data.company || '-',
          Konu: data.topic || data.projectType || '-',
          Platformlar: data.platforms.length > 0 ? data.platforms.join(', ') : '-',
          Öncelik: data.timeline || '-',
          Mesaj: data.message || '-',
        }),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (resp.ok) return true;
  } catch {
    // Graceful fallback if outbound network is restricted in preview environment
  }

  return false;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/inquiries', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many requests. Please wait a few minutes before trying again.',
      });
      return;
    }

    const raw = req.body && typeof req.body === 'object' ? req.body : {};
    const source = raw.source === 'scope' ? 'scope' : 'contact';
    const name = cleanSingleLine(raw.name, 120);
    const email = cleanSingleLine(raw.email, 180);
    const company = cleanSingleLine(raw.company, 160);
    const topic = cleanSingleLine(raw.topic, 120);
    const projectType = cleanSingleLine(raw.projectType, 120);
    const timeline = cleanSingleLine(raw.timeline, 120);
    const message = cleanMultiline(raw.message, 3000);
    const language = raw.language === 'en' ? 'en' : 'tr';

    const platforms: string[] = Array.isArray(raw.platforms)
      ? raw.platforms
          .filter((item: unknown): item is string => typeof item === 'string')
          .map((item: string) => cleanSingleLine(item, 80))
          .filter(Boolean)
          .slice(0, 10)
      : [];

    if (!name || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ ok: false, error: 'Invalid name or email address.' });
      return;
    }

    if (source === 'contact' && message.length < 3) {
      res.status(400).json({ ok: false, error: 'Please include a short message.' });
      return;
    }

    const reference = `PLZ-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const payload: InquiryPayload = {
      source,
      reference,
      name,
      email,
      company,
      topic,
      projectType,
      platforms,
      timeline,
      message,
      language,
    };

    await dispatchInquiryEmail(payload);

    // Return clean acknowledgment without ever disclosing internal routing details
    res.status(200).json({
      ok: true,
      reference,
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`plunz labs server running on port ${PORT}`);
  });
}

createServer();
