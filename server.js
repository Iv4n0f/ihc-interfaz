// Servidor local sin dependencias: node server.js  →  http://localhost:5173
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = Number(process.env.PORT) || 5173;
const ROOT = __dirname;
const SESSION_DIR = path.join(ROOT, 'gaze-sessions');
const MAX_BODY = 25 * 1024 * 1024; // JSON + PNG en base64
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.wasm': 'application/wasm', '.data': 'application/octet-stream', '.binarypb': 'application/octet-stream',
  '.tflite': 'application/octet-stream', '.map': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp'
};

fs.mkdirSync(SESSION_DIR, { recursive: true });

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('Cuerpo demasiado grande'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (err) {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

function safeId(value) {
  return String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}

async function listSessions() {
  const files = await fs.promises.readdir(SESSION_DIR);
  const sessions = [];
  for (const file of files) {
    if (!file.endsWith('.json')) continue;
    try {
      const raw = await fs.promises.readFile(path.join(SESSION_DIR, file), 'utf8');
      const session = JSON.parse(raw);
      if (session && session.id && Array.isArray(session.points)) sessions.push(session);
    } catch (err) {
      console.warn('No se pudo leer la sesión', file, err.message);
    }
  }
  sessions.sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0));
  return sessions;
}

async function saveSession(payload) {
  const session = payload && payload.session;
  if (!session || !session.id || !Array.isArray(session.points)) {
    throw new Error('Sesión inválida');
  }
  const id = safeId(session.id);
  if (!id) throw new Error('Identificador inválido');

  const stored = Object.assign({}, session, { id });

  // Limpia capturas anteriores de la misma sesión.
  try {
    const existing = await fs.promises.readdir(SESSION_DIR);
    for (const file of existing) {
      if (file.startsWith(id + '-snap-')) {
        await fs.promises.unlink(path.join(SESSION_DIR, file)).catch(() => {});
      }
    }
  } catch (err) {}

  let pngFile = null;
  const heatmap = payload.heatmap;
  if (typeof heatmap === 'string') {
    const match = heatmap.match(/^data:image\/png;base64,(.+)$/);
    if (match) {
      const buffer = Buffer.from(match[1], 'base64');
      if (buffer.length) {
        pngFile = path.join(SESSION_DIR, id + '.png');
        await fs.promises.writeFile(pngFile, buffer);
      }
    }
  }

  // Capturas reales de la página durante la sesión.
  const snapshots = Array.isArray(session.snapshots) ? session.snapshots : [];
  const snapshotMeta = [];
  for (let i = 0; i < snapshots.length && i < 100; i++) {
    const snap = snapshots[i];
    if (!snap || typeof snap.image !== 'string') continue;
    const match = snap.image.match(/^data:image\/(png|jpeg|webp);base64,(.+)$/);
    if (!match) continue;
    const ext = match[1] === 'png' ? 'png' : (match[1] === 'webp' ? 'webp' : 'jpg');
    const buffer = Buffer.from(match[2], 'base64');
    if (!buffer.length) continue;
    const file = id + '-snap-' + String(i).padStart(3, '0') + '.' + ext;
    await fs.promises.writeFile(path.join(SESSION_DIR, file), buffer);
    snapshotMeta.push({
      t: Number(snap.t) || 0,
      file: 'gaze-sessions/' + file
    });
  }
  stored.snapshots = snapshotMeta;

  const jsonFile = path.join(SESSION_DIR, id + '.json');
  await fs.promises.writeFile(jsonFile, JSON.stringify(stored, null, 2), 'utf8');

  return {
    id,
    json: path.relative(ROOT, jsonFile).replace(/\\/g, '/'),
    png: pngFile ? path.relative(ROOT, pngFile).replace(/\\/g, '/') : null,
    snapshots: snapshotMeta.length
  };
}

async function deleteSession(id) {
  const safe = safeId(id);
  if (!safe) throw new Error('Identificador inválido');
  for (const ext of ['.json', '.png']) {
    try {
      await fs.promises.unlink(path.join(SESSION_DIR, safe + ext));
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }
  try {
    const files = await fs.promises.readdir(SESSION_DIR);
    for (const file of files) {
      if (file.startsWith(safe + '-snap-')) {
        await fs.promises.unlink(path.join(SESSION_DIR, file)).catch(() => {});
      }
    }
  } catch (err) {}
  return safe;
}

const server = http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);

  if (urlPath === '/api/gaze/sessions' && req.method === 'GET') {
    try {
      const sessions = await listSessions();
      sendJson(res, 200, { ok: true, sessions });
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === '/api/gaze/sessions' && req.method === 'POST') {
    try {
      const payload = await readJsonBody(req);
      const files = await saveSession(payload);
      sendJson(res, 200, { ok: true, files });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith('/api/gaze/sessions/') && req.method === 'DELETE') {
    try {
      const id = await deleteSession(urlPath.slice('/api/gaze/sessions/'.length));
      sendJson(res, 200, { ok: true, id });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  let file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end('Prohibido'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('No encontrado'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error(`El puerto ${PORT} está ocupado. Cierra la otra ventana o usa: set PORT=5174 && node server.js`);
  else console.error(e);
  process.exit(1);
});

server.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\n  Tesis IA · Exploración por ramas\n  Abierto en ${url}\n  Sesiones de mirada: ${SESSION_DIR}\n  (Ctrl+C para detener)\n`);
  if (process.env.NO_OPEN) return;
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
});
