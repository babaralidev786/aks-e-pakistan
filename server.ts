import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { VERIFIED_PAKISTAN_PHOTOS } from './src/data/verifiedPhotos';
import { buildAttributionCertificate, buildDownloadFilename } from './src/utils/archiveUtils';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

interface StoreData {
  reviews: Array<Record<string, unknown>>;
  bookings: Array<Record<string, unknown>>;
}

function readStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: StoreData = { reviews: [], bookings: [] };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as StoreData;
  } catch {
    return { reviews: [], bookings: [] };
  }
}

function writeStore(data: StoreData) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', verifiedPhotos: VERIFIED_PAKISTAN_PHOTOS.length });
  });

  // Stream verified high-resolution photograph with attachment filename and attribution headers
  app.get('/api/download/:id', async (req, res) => {
    const photo = VERIFIED_PAKISTAN_PHOTOS.find((p) => p.id === req.params.id);
    if (!photo) {
      res.status(404).json({ error: 'Verified photograph not found' });
      return;
    }

    const filename = buildDownloadFilename(photo);
    try {
      const upstream = await fetch(photo.fullUrl, {
        headers: {
          'User-Agent': 'AksEPakistanArchive/1.0 (https://aksepakistan.pk; contact@aksepakistan.pk)',
        },
      });

      if (!upstream.ok || !upstream.body) {
        res.status(502).json({ error: 'Unable to fetch upstream high-resolution image' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'image/jpeg';
      const arrayBuf = await upstream.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', String(buffer.length));
      res.setHeader('X-Image-Attribution', `${photo.artist} (${photo.license})`);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buffer);
    } catch {
      res.status(502).json({ error: 'Failed to stream high-resolution download' });
    }
  });

  // Download attribution certificate .txt file
  app.get('/api/attribution/:id', (req, res) => {
    const photo = VERIFIED_PAKISTAN_PHOTOS.find((p) => p.id === req.params.id);
    if (!photo) {
      res.status(404).json({ error: 'Verified photograph not found' });
      return;
    }

    const text = buildAttributionCertificate(photo);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${photo.id}-attribution.txt"`);
    res.send(text);
  });

  // Guest/Fallback API for reviews & tour bookings (persisted on disk in data/store.json)
  app.get('/api/community-data', (_req, res) => {
    const store = readStore();
    res.json(store);
  });

  app.post('/api/reviews', (req, res) => {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body.authorName !== 'string' || typeof body.comment !== 'string') {
      res.status(400).json({ error: 'Invalid review payload' });
      return;
    }
    const store = readStore();
    const entry = {
      ...body,
      id: typeof body.id === 'string' ? body.id : `rev_${Date.now()}`,
    };
    store.reviews = [entry, ...store.reviews].slice(0, 100);
    writeStore(store);
    res.status(201).json(entry);
  });

  app.post('/api/bookings', (req, res) => {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body.travelerName !== 'string' || typeof body.tourId !== 'string') {
      res.status(400).json({ error: 'Invalid booking payload' });
      return;
    }
    const store = readStore();
    const entry = {
      ...body,
      id: typeof body.id === 'string' ? body.id : `bk_${Date.now()}`,
    };
    store.bookings = [entry, ...store.bookings].slice(0, 100);
    writeStore(store);
    res.status(201).json(entry);
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aks-e-Pakistan server listening on http://localhost:${PORT}`);
  });
}

startServer();
