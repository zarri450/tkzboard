import { db, getJSON, setJSON, xbl, slug, CACHE_MS } from '../lib/core.js';

export default async function handler(req, res) {
  try {
    const name = slug(req.query.u);
    const profile = await getJSON(`profile:${name}`);
    const id = String(req.query.t || '');
    if (!profile || !profile.games.some((g) => g.id === id)) return res.status(404).json({ error: 'Jeu introuvable.' });

    const cacheKey = `game:${name}:${id}`;
    let cached = await getJSON(cacheKey);
    if (!cached || Date.now() - cached.updated > CACHE_MS) {
      const data = await xbl(`/achievements/player/${profile.xuid}/${id}`, await db('GET', `key:${name}`));
      cached = {
        updated: Date.now(),
        list: (data.achievements || []).map((a) => ({
          name: a.name,
          desc: a.description || a.lockedDescription || '',
          ok: a.progressState === 'Achieved' || a.unlocked === true,
          points: Number(a.rewards?.[0]?.value ?? a.gamerscore ?? 0),
          rarity: a.rarity?.currentPercentage ?? null,
        })),
      };
      await setJSON(cacheKey, cached);
    }
    res.status(200).json(cached);
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'Impossible de charger les succès pour le moment.' });
  }
}
