# PhytoVigie

Surveillance sanitaire des cultures, en serre et en plein champ : maladies, ravageurs, virus, carences, excès et anomalies.
Application web installable sur téléphone et ordinateur, en français, anglais et arabe.

- **Foyers** : photos des symptômes, gravité, incidence, position sur le plan (rang), GPS et carte.
- **Suivi** : évolution de chaque foyer, alertes, corrections avec motif et ancienne valeur conservée.
- **Guide** : 63 problèmes avec dessins de symptômes et recherche par ce que l'on voit.
- **Rapport** : impression ou PDF, export CSV pour Excel.
- **Hors ligne** : la saisie fonctionne sans réseau et part au retour de la connexion.
- **Un espace séparé par entreprise**, avec trois niveaux de compte :

| | Administrateur | Compte principal | Collègue |
|---|---|---|---|
| Créer les entreprises et tous les comptes | oui | | |
| Gérer ses collègues et ses parcelles | | oui | |
| Signaler, suivre, voir les rapports | | oui | oui |
| Corriger ou supprimer un foyer | | tous | les siens |

Sans configuration, le site propose seulement la démonstration (données fictives, dans le navigateur).

## Mise en service (environ 10 minutes)

1. **Créer la base.** Sur [supabase.com](https://supabase.com), créez un projet. Choisissez la région la plus proche.
2. **Installer.** Dans *SQL Editor*, collez tout le contenu de `supabase/schema.sql`, puis *Run*.
3. **Créer votre compte administrateur.** Toujours dans *SQL Editor*, avec votre propre mot de passe :
   ```sql
   select phyto.install_admin('Karim', 'un-mot-de-passe-solide');
   ```
   Vous vous connecterez avec le code entreprise `iainas`. La même commande sert à réinitialiser ce mot de passe.
4. **Relier l'application.** Dans *Settings > API*, copiez l'adresse du projet et la clé *anon* (ou *publishable*) dans `src/config.json` :
   ```json
   { "url": "https://xxxx.supabase.co", "key": "votre-cle-publique" }
   ```
   Le site et l'APK lisent tous les deux ce fichier : il n'y a rien à réinstaller sur les téléphones.
   **Ne mettez jamais la clé *service_role* ou *secret*.**

## Publier sur phytovigie.iainas.com

Avant l'activation du sous-domaine, le site est à `https://karimzinoun.github.io/phytovigie/`.

1. Chez le vendeur du domaine iainas.com, ajoutez un enregistrement DNS : type `CNAME`, nom `phytovigie`, valeur `karimzinoun.github.io`.
2. Chaque envoi sur `main` teste, compile et publie le site sur la branche `gh-pages`.
   Le sous-domaine est pris en compte dès que le DNS répond : relancez alors le workflow (*Actions > Run workflow*).
3. Une seule fois, dans *Settings > Pages* : source *Deploy from a branch*, branche `gh-pages`, dossier `/ (root)`. Vérifiez le domaine, puis cochez *Enforce HTTPS*.

## APK Android

L'APK est proposé sur `https://phytovigie.iainas.com/PhytoVigie.apk`.
Pour qu'il soit recompilé à chaque envoi, ajoutez deux secrets dans *Settings > Secrets and variables > Actions* :
`PV_KEYSTORE_B64` (la clé de signature en base64) et `PV_KEYSTORE_PASSWORD`.
**Gardez une copie de la clé hors de ce dépôt public.** Sans elle, les mises à jour ne s'installent plus par-dessus.

Si votre base n'est pas en `*.supabase.co`, ajoutez son adresse à `connect-src` dans `src/index.html`. Si le site change d'adresse, modifiez aussi `SITES` dans `src/api.js` et `connect-src`.

## Développement

```
npm ci
npm test        # sécurité et règles, sur un vrai PostgreSQL embarqué
npm run build   # produit dist/
npm run apk     # produit apk/PhytoVigie.apk (voir scripts/apk.sh)
```

## À savoir

- Les photos sont réduites (environ 100 à 300 Ko) et stockées dans la base. Surveillez l'espace dans Supabase et passez à une offre supérieure si besoin.
- Un projet Supabase gratuit est mis en pause après une période sans activité. Vérifiez aussi les sauvegardes de votre offre.
- Après 8 mots de passe faux, un compte est bloqué 15 minutes.
- Le guide oriente le diagnostic. Il ne remplace ni un technicien ni un laboratoire.
