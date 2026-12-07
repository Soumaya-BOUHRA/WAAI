# Guide de contenu — fiches Institutions WAAI

Ce guide explique comment rédiger, relire et compléter les fiches institutions de WAAI.
Il s’adresse en priorité aux relecteurs non développeurs (juristes, journalistes, enseignants).

## Principes non négociables

1. **Neutralité.** Aucun jugement de valeur, aucune préférence partisane, aucun adjectif militant.
2. **Aucun fait sans source.** Une observation de la section « Dans la pratique » doit être reliée à
   une source identifiable. Une observation sans source n’est ni enregistrée ni affichée.
3. **Rien d’inventé.** Pas de chiffre, date, pourcentage, numéro d’article, nom de personne,
   citation ou lien qui ne soit fourni et vérifiable.
4. **Contenu = brouillon à vérifier.** Tant qu’une fiche n’a pas été relue, elle reste avec
   `needsReview: true` et `sources: []`. L’interface affiche « Contenu en cours de vérification ».
5. **Points de vue attribués.** Sur un sujet débattu, présente au moins deux points de vue, chacun
   attribué à son auteur et sourcé (« Selon… »), sans conclure à la place du lecteur.
6. **Bilingue.** Chaque texte existe en `fr` et en `ar`. Si l’arabe manque, l’interface affiche le
   français.

## Où se trouve le contenu

Un fichier par fiche : `server/content/institutions/<slug>.json`.
Le fichier est lisible et modifiable sans toucher au code.

Après modification :

```bash
cd server
npm run seed:institutions          # crée les fiches absentes, ne remplace pas l’existant
npm run seed:institutions:update   # écrase explicitement les fiches existantes
```

Le seed est idempotent : il n’y a jamais de doublon, l’upsert se fait par `slug`.

## Structure d’une fiche

| Champ | Rôle |
| --- | --- |
| `slug` | Identifiant unique, minuscules et tirets. |
| `kind` | `text`, `institution` ou `family`. |
| `parent` | Slug de la famille pour une sous-institution. |
| `order` | Ordre d’affichage. |
| `icon` | Nom d’icône existant dans `client/src/components/Icon.jsx`. |
| `name` | Nom en français et en arabe. |
| `tagline` | Phrase d’introduction courte. |
| `definition` | Ce que c’est. |
| `role` | Rôle et missions, composition et fonctionnement généraux. |
| `stakes` | Enjeux, formulés comme des questions ou des thèmes. |
| `limits` | Bornes, contrôles et équilibres prévus par le cadre. |
| `topics` | Un thème par badge de la carte. |
| `reality` | `findings`, `viewpoints` et `note`. |
| `keyTerms` | Petit glossaire. |
| `sources` | Sources de la fiche. |
| `related` | Slugs de fiches liées. |
| `lessons` | Slugs de leçons liées. |
| `needsReview` | `true` tant que la fiche n’est pas validée. |
| `lastReviewedAt` | Date de dernière vérification (ou `null`). |
| `status` | `draft` ou `published`. |

## Rédiger chaque section

### Définition

Répondre à « qu’est-ce que c’est ? » en quelques phrases. Rester général et pédagogique.
Ne pas détailler une procédure administrative (pièces, frais, délais).

### Rôle et missions

Décrire ce que fait l’institution et, en termes généraux, comment elle fonctionne.
Éviter les affirmations qui dépendent d’un texte précis non encore cité.

### Enjeux

Présenter les questions qui comptent pour le citoyen sous forme de thèmes ou de questions.
Ne pas transformer un enjeu en affirmation de fait.

### Limites

Décrire ce que le cadre prévoit comme bornes, contrôles et équilibres : ce que l’institution
ne peut pas faire et par qui elle est contrôlée.

### Dans la pratique

Cette section n’affiche **que** des observations sourcées.

- `findings` : observations de type `data`, `report`, `study` ou `event`, chacune avec une `source`.
- `viewpoints` : points de vue attribués (`holder`, `position`) avec une `source`.
- `note` : mention générale, sans fait non sourcé.

Une observation sans source est refusée par l’API (`400`). Une URL de source doit commencer par
`http://` ou `https://`.

### Thèmes

Chaque badge de la carte doit avoir une entrée `topics` avec :

- `slug` : ancre stable, utilisée dans l’URL `/institutions/:slug#topic-slug` ;
- `label` : libellé bilingue ;
- `body` : texte bilingue en Markdown ;
- `sources` : sources du thème.

## Hiérarchie des sources

Du plus fort au plus faible :

1. **Texte juridique** : Constitution, loi, décret, règlement.
2. **Institution officielle** : rapport annuel, publication officielle, données de l’institution.
3. **Étude** : recherche universitaire ou organisme reconnu.
4. **Presse** : article identifiable, avec auteur et date.

Une source doit avoir un `title`. `publisher`, `url`, `date` et `type` sont recommandés.
Pour une source en ligne, renseigner `url` et si possible `accessedAt`.

## Formules neutres

- « Le cadre prévoit… »
- « Selon [institution], … »
- « Ce point est débattu : certains estiment que…, d’autres que… »
- « Les informations disponibles ne permettent pas de conclure. »

## Erreurs à éviter

- Un chiffre sans source ou sans période.
- Un adjectif de jugement (« excellent », « scandaleux », « incompétent »).
- Une généralisation (« toujours », « jamais », « tous »).
- Une source anonyme (« un ami », « on dit »).
- Un lien non vérifié ou en `javascript:`.
- Une procédure administrative détaillée non validée.
- Une citation sans auteur ni source.

## Ajouter une fiche

1. Créer `server/content/institutions/<slug>.json` en copiant une fiche existante.
2. Renseigner tous les champs bilingues.
3. Laisser `needsReview: true`, `sources: []`, `lastReviewedAt: null`.
4. Lancer `npm run seed:institutions`.
5. Vérifier la fiche sur `/institutions/<slug>`.

## Ajouter une source

1. Ouvrir le fichier JSON de la fiche.
2. Ajouter l’objet source dans `sources` (ou dans `topics[].sources`).
3. Vérifier que l’URL commence par `http://` ou `https://`.
4. Relancer le seed avec `--update` si la fiche existe déjà.

## Ajouter une observation

1. Vérifier que la source est identifiable et consultable.
2. Ajouter l’observation dans `reality.findings` avec sa `source` complète.
3. Pour un point de vue, utiliser `reality.viewpoints` avec `holder`, `position` et `source`.
4. Ne jamais ajouter d’observation sans source : l’API la refuserait.

## Avant de publier

- [ ] Chaque affirmation importante est reliée à une source.
- [ ] Aucun chiffre, date, nom ou lien n’est inventé.
- [ ] Les textes français et arabes sont relus.
- [ ] Les points de vue sont attribués et sourcés.
- [ ] `needsReview` passe à `false` uniquement après validation.
- [ ] `lastReviewedAt` est renseigné à la date de validation.
- [ ] `status` passe à `published`.
