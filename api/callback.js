import { db, setJSON, fetchProfile, slug, token, cookie } from '../lib/core.js';

export default async function handler(req, res) {
  const code = req.query.code;
  if (!code || !req.cookies?.pending) return res.redirect(302, '/?erreur=connexion');
  try {
    const r = await fetch('https://xbl.io/app/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ code, app_key: process.env.XBL_PUBLIC_KEY }),
    });
    const claim = await r.json();
    const key = claim.app_key ?? claim.content?.app_key;
    if (!r.ok || !key) throw new Error(`Échange du code refusé (${r.status})`);

    const profile = await fetchProfile(key);
    const name = slug(profile.gamertag);
    await setJSON(`profile:${name}`, profile);
    await db('SET', `key:${name}`, key);
    const sid = token();
    await db('SET', `session:${sid}`, name, 'EX', 2592000);
    res.setHeader('Set-Cookie', [cookie('sid', sid, 2592000), cookie('pending', '', 0)]);
    res.redirect(302, `/u/${encodeURIComponent(profile.gamertag)}`);
  } catch (e) {
    console.error(e.message);
    res.redirect(302, '/?erreur=connexion');
  }
}
