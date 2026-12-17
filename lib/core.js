import { randomBytes } from 'node:crypto';

export const CACHE_MS = 6 * 3600 * 1000;

export async function db(...cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('Base de données indisponible');
  return (await r.json()).result;
}
export const getJSON = async (k) => JSON.parse((await db('GET', k)) || 'null');
export const setJSON = (k, v) => db('SET', k, JSON.stringify(v));

export async function xbl(path) {
  const r = await fetch(`https://api.xbl.io/v2${path}`, {
    headers: { 'X-Authorization': process.env.XBL_API_KEY, Accept: 'application/json', 'Accept-Language': 'fr-FR' },
  });
  if (!r.ok) throw new Error(`OpenXBL a répondu ${r.status}`);
  const j = await r.json();
  return j.content ?? j;
}

export const slug = (s) => String(s || '').toLowerCase().slice(0, 40);
export const token = () => randomBytes(24).toString('hex');
export const cookie = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

export const settings = (account) =>
  Object.fromEntries((account.profileUsers?.[0]?.settings || []).map((x) => [x.id, x.value]));

// Limite les abus, pour protéger le quota gratuit
export async function tooMany(req, action, max) {
  const ip = String(req.headers?.['x-forwarded-for'] || 'inconnue').split(',')[0];
  const k = `rate:${action}:${ip}`;
  const n = await db('INCR', k);
  if (n === 1) await db('EXPIRE', k, 600);
  return n > max;
}

export async function fetchProfile(xuid) {
  const s = settings(await xbl(`/account/${xuid}`));
  if (!s.Gamertag) throw new Error('Réponse Xbox inattendue (compte)');
  const history = await xbl(`/achievements/player/${xuid}`);
  const games = (history.titles || []).map((t) => ({
    id: String(t.titleId),
    name: t.name,
    image: String(t.displayImage || '').replace(/^http:/, 'https:'),
    done: t.achievement?.currentAchievements || 0,
    score: t.achievement?.currentGamerscore || 0,
    maxScore: t.achievement?.totalGamerscore || 0,
    pct: t.achievement?.progressPercentage || 0,
    last: t.titleHistory?.lastTimePlayed || '',
  }));
  return {
    xuid,
    gamertag: s.Gamertag,
    avatar: String(s.GameDisplayPicRaw || '').replace(/^http:/, 'https:'),
    gamerscore: Number(s.Gamerscore) || 0,
    games,
    updated: Date.now(),
  };
}

export async function owner(req) {
  const sid = req.cookies?.sid;
  return sid ? db('GET', `session:${sid}`) : null;
}
