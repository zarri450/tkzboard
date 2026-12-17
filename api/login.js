import { cookie, token } from '../lib/core.js';

export default function handler(req, res) {
  // XBL_LOGIN_URL : l'adresse de connexion affichée dans ton application sur xbl.io
  if (!process.env.XBL_LOGIN_URL) return res.status(500).send('Il manque le réglage XBL_LOGIN_URL.');
  res.setHeader('Set-Cookie', cookie('pending', token(), 600));
  res.redirect(302, process.env.XBL_LOGIN_URL);
}
