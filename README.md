# TKZboard

Profils publics Xbox : jeux, succès, badges à paliers.

## Mise en ligne (gratuit)

1. **GitHub** : crée un compte, puis un dépôt `tkzboard`. Clique sur « uploading an existing file »
   et glisse tout le **contenu** de ce dossier (api, lib, public, package.json, vercel.json).
2. **Vercel** : crée un compte avec GitHub, « Add New > Project », importe le dépôt, puis « Deploy ».
   Choisis le nom `tkzboard`. Note l'adresse obtenue.
3. **Base de données** : dans le projet Vercel, onglet Storage, ajoute **Upstash Redis** (offre gratuite)
   et connecte-la au projet. Les réglages de la base sont ajoutés tout seuls.
4. **OpenXBL** : sur https://xbl.io, menu « API Keys », copie ta clé.
5. **Réglage** : dans Vercel, Environment Variables, ajoute `XBL_API_KEY` avec cette clé.
6. Redéploie, ouvre le site et crée ton profil avec ton gamertag.

Ne mets jamais de clé dans les fichiers ou sur GitHub.

## À savoir

- Testé avec de fausses réponses Xbox, pas encore avec un vrai compte.
- L'offre gratuite d'OpenXBL est limitée (150 requêtes par heure au départ).
  Les profils sont donc gardés 6 heures avant d'être actualisés.
- Vercel Hobby est réservé aux usages non commerciaux.
- Pas encore dans cette version : heures de jeu, abonnés, avis, tier list, liste à faire, calendrier.
