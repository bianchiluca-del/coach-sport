# Coach Sport

Appli de coaching sportif (bilan de départ, programme composé par l'IA, séances guidées, espace coach).

- En ligne : https://bianchiluca-del.github.io/coach-sport/
- Même compte Supabase que Coach Nutrition, mais invitations et places séparées (codes `CS-…`).
- L'IA passe par le serveur Cloudflare de Coach Nutrition (tâche `sport_program`).

## Commandes

| Commande | Effet |
|---|---|
| `npm install` | Installe les dépendances |
| `npm run dev` | Lance l'appli en local |
| `npm test` | Lance les tests du moteur |
| `npm run build` | Construit le site dans `dist/` |
| `npm run bank -- <fedb.json> <wger.json> public/data/exercises.json` | Reconstruit la banque d'exercices |

Le déploiement est automatique à chaque push sur `main` (GitHub Actions → branche `gh-pages`).
