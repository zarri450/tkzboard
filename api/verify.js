import { db, getJSON, setJSON, xbl, fetchProfile, tooMany, slug, token, cookie } from '../lib/core.js';

// Étape 2 : le code doit être dans la bio, ce qui prouve que le compte est au joueur
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode refusée.' });
  try {
    const id = req.cookies?.pending;
    const pending = id ? await getJSON(`pending:${id}`) : null;
    if (!pending) return res.status(400).json({ error: 'Code expiré, recommence.' });
    if (await tooMany(req, 'verify', 10)) return res.status(429).json({ error: 'Trop d’essais, attends 10 minutes.' });

    let found = false;
    for (const path of [`/account/${pending.xuid}`, `/player/summary/${pending.xuid}`]) {
      try {
        if (JSON.stringify(await xbl(path)).includes(pending.code)) { found = true; break; }
      } catch (e) {
        console.error(e.message);
      }
    }
    if (!found) return res.status(403).json({ error: 'Code pas encore trouvé dans ta bio. Attends une minute et réessaie.' });

    const profile = await fetchProfile(pending.xuid);
    const name = slug(profile.gamertag);
    await setJSON(`profile:${name}`, profile);
    const sid = token();
    await db('SET', `session:${sid}`, name, 'EX', 2592000);
    await db('DEL', `pending:${id}`);
    res.setHeader('Set-Cookie', [cookie('sid', sid, 2592000), cookie('pending', '', 0)]);
    res.status(200).json({ gamertag: profile.gamertag });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'Impossible de créer le profil. Vérifie que tes jeux sont publics.' });
  }
}
