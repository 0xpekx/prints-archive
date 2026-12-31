// Keeps a prints archive mirror up to date: downloads what changed from the main copy and checks
// every file against the manifest's SHA-256 before it replaces anything. Needs Node 18 or later.
//   node .github/scripts/sync.mjs <main copy url> [folder]
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

const [base, dir = '.'] = process.argv.slice(2);
if (!base) { console.error('usage: node .github/scripts/sync.mjs <main copy url> [folder]'); process.exit(1); }
const root = base.endsWith('/') ? base : base + '/';
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const maxRetries = 6;
const maxRetryAfterMs = 5 * 60_000;

function retryAfterMs(header) {
  const value = header?.trim() ?? '';
  if (/^\d+$/.test(value)) return Number(value) * 1_000;
  if (!/^[A-Za-z]{3}/.test(value)) return null;
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(0, date - Date.now());
}

// A manifest file may briefly be unavailable while the upstream archive is publishing.
// Only retry 404s for required, manifest-listed files; other missing URLs still fail fast.
const get = async (rel, { retryMissing = false } = {}) => {
  const url = new URL(rel, root);
  for (let retries = 0; ; retries++) {
    const response = await fetch(url);
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    const retryable = response.status === 429 || (retryMissing && response.status === 404);
    if (!retryable || retries === maxRetries) {
      throw new Error(`${rel}: HTTP ${response.status}`);
    }

    const retryAfter = retryAfterMs(response.headers.get('retry-after'));
    const waitMs = retryAfter ?? Math.min(5_000 * 2 ** retries, 60_000);
    if (waitMs > maxRetryAfterMs) {
      throw new Error(`${rel}: HTTP ${response.status} (Retry-After exceeds the 5-minute retry limit)`);
    }

    await response.body?.cancel().catch(() => {});
    console.warn(`${rel}: HTTP ${response.status}, retrying in ${Math.ceil(waitMs / 1_000)}s (${retries + 1}/${maxRetries})`);
    await delay(waitMs);
  }
};
const destination = path.resolve(dir);
function inside(rel) {
  const file = path.resolve(destination, rel);
  const first = path.relative(destination, file).split(path.sep, 1)[0].toLowerCase();
  if (!file.startsWith(destination + path.sep) || /(^|\/)\.\.?(\/|$)/.test(rel) ||
      first === '.git' || first === '.github') {
    throw new Error(`refusing path ${rel}`);
  }
  return file;
}

const mbytes = await get('manifest.json'), manifest = JSON.parse(mbytes);
const old = await fs.readFile(inside('manifest.json'), 'utf8').then(JSON.parse, () => null);
const updates = manifest.files.map(entry => ({ entry, dest: inside(entry.path) }));
const keep = new Set(manifest.files.map(f => f.path));
const obsolete = (old?.files || []).filter(f => !keep.has(f.path)).map(f => inside(f.path));
let fetched = 0;
for (const { entry: f, dest } of updates) {
  const have = await fs.readFile(dest).catch(() => null);
  if (have && have.length === f.size && sha(have) === f.sha256) continue;
  const bytes = await get(f.path, { retryMissing: true });
  if (bytes.length !== f.size || sha(bytes) !== f.sha256) throw new Error(`${f.path} doesn't match the manifest; nothing more was changed`);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, bytes);
  fetched++;
}
// files the old manifest listed and the new one doesn't (never anything else in the folder)
for (const file of obsolete) await fs.unlink(file).catch(() => {});
// the torrent is a nice-to-have: a missing one doesn't stop the update
await get('prints-archive.torrent').then(t => fs.writeFile(inside('prints-archive.torrent'), t)).catch(e => console.warn('torrent:', e.message));
await fs.writeFile(inside('manifest.json'), mbytes);
console.log(`up to date: ${manifest.files.length} files, ${fetched} downloaded, ${obsolete.length} removed (built ${manifest.built})`);
