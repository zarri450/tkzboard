import { db, getJSON, setJSON, fetchProfile, owner, slug, cookie, CACHE_MS } from '../lib/core.js';

export default async function handler(req, res) {
  try {
    const me = await owner(req);
    const name = req.query.u ? slug(req.query.u) : me;

    if (req.method === 'DELETE') {
      if (!me) return res.status(401).json({ error: 'Connecte-toi d’abord.' });
      const games = (await getJSON(`profile:${me}`))?.games || [];
      await db('DEL', `profile:${me}`, `key:${me}`, `session:${req.cookies.sid}`, ...games.map((g) => `game:${me}:${g.id}`));
      res.setHeader('Set-Cookie', cookie('sid', '', 0));
      return res.status(200).json({ ok: true });
    }

    let profile = name ? await getJSON(`profile:${name}`) : null;
    if (!profile) return res.status(404).json({ error: 'Aucun profil à ce nom.' });

    // Actualisation au plus toutes les 6 h, pour économiser le quota gratuit
    if (Date.now() - profile.updated > CACHE_MS) {
      try {
        profile = await fetchProfile(await db('GET', `key:${name}`));
        await setJSON(`profile:${name}`, profile);
      } catch (e) {
        console.error(e.message); // on garde l'ancienne version
      }
    }
    const { xuid, ...publicData } = profile;
    res.status(200).json({ ...publicData, mine: me === name });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: 'Erreur du serveur, réessaie plus tard.' });
  }
}
