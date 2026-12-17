import { randomInt } from 'node:crypto';
import { db, xbl, tooMany, token, cookie } from '../lib/core.js';

// Étape 1 : on trouve le joueur et on lui donne un code à mettre dans sa bio
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode refusée.' });
  try {
    const wanted = String(req.body?.gamertag || '').trim();
    if (!wanted || wanted.length > 30) return res.status(400).json({ error: 'Écris ton gamertag.' });
    if (await tooMany(req, 'start', 5)) return res.status(429).json({ error: 'Trop d’essais, attends 10 minutes.' });

    const found = await xbl(`/search/${encodeURIComponent(wanted)}`);
    const player = (found.people || found.profileUsers || []).find((p) => {
      const tag = p.gamertag || p.settings?.find((s) => s.id === 'Gamertag')?.value;
      return String(tag).toLowerCase() === wanted.toLowerCase();
    });
    if (!player) return res.status(404).json({ error: 'Gamertag introuvable.' });

    const code = `TKZ-${randomInt(100000, 1000000)}`;
    const id = token();
    await db('SET', `pending:${id}`, JSON.stringify({ xuid: player.xuid || player.id, gamertag: wanted, code }), 'EX', 1800);
    res.setHeader('Set-Cookie', cookie('pending', id, 1800));
    res.status(200).json({ code, gamertag: wanted });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'Xbox ne répond pas, réessaie plus tard.' });
  }
}
