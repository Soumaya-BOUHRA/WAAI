# Guide du mouvement — WAAI

Ce document décrit le système d'animation du front (`client/`). Il sert de
référence pour ajouter une animation sans casser la cohérence, la lisibilité ou
les performances.

## Principes

1. **Sobriété.** Le mouvement accompagne la lecture, il ne la remplace pas.
   Pas de rebond permanent, pas de boucle décorative (sauf le chargeur
   d'accueil historique, conservé volontairement).
2. **Un seul mécanisme d'apparition.** Tout passe par `data-reveal` et un
   unique `IntersectionObserver` partagé (`MotionProvider`).
3. **Le contenu est visible par défaut.** Le masquage n'existe que sous
   `.waai-motion-ready`, classe ajoutée par JS après détection des capacités.
   Sans JS, sans `IntersectionObserver` ou avec `prefers-reduced-motion`, tout
   reste affiché.
4. **Deux propriétés seulement.** On n'anime que `transform` et `opacity`.
   Aucune animation de `width`, `height`, `top`, `left` ou `box-shadow`.
5. **Durées courtes.** Maximum 700 ms. `will-change` n'est posé que pendant
   l'animation, puis retiré.
6. **RTL.** Les directions horizontales utilisent la variable `--dir`
   (`1` en LTR, `-1` en `html[dir='rtl']`).

## Jetons (tokens)

Définis dans `client/src/index.css` :

```css
--dur-fast: 180ms;
--dur: 280ms;
--dur-slow: 450ms;
--dur-slower: 700ms;
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
--stagger: 60ms;
--reveal-distance: 18px;
```

## Apparition au défilement

Utiliser le composant `Reveal` (`client/src/ui.jsx`) plutôt que des classes
manuelles :

```jsx
import { Reveal } from '../ui'

<Reveal delay={80}>…</Reveal>
<Reveal as="article" variant="left" delay={120}>…</Reveal>
```

Attributs disponibles sur n'importe quel élément :

| Attribut | Rôle |
| --- | --- |
| `data-reveal` | Valeur `up`, `down`, `left`, `right`, `scale` ou `fade`. |
| `data-reveal-delay` | Délai en ms avant l'apparition. |
| `data-reveal-group` | Les enfants `[data-reveal]` sont décalés automatiquement de `--stagger`. |
| `data-reveal-onload` | Élément au-dessus de la ligne de flottaison qui doit tout de même jouer sa cascade (héros). |

Ne jamais ajouter un second `IntersectionObserver` pour révéler du contenu.

## Barres et anneaux de progression

Partir de 0 puis rejoindre la valeur réelle avec `transform: scaleX()` :

```jsx
<div className="progress" style={{ '--progress': inView ? value / 100 : 0 }}>
  <i />
</div>
```

```css
.progress > i {
  width: 100%;
  transform: scaleX(var(--progress, 0));
  transform-origin: left;
  transition: transform var(--dur-slower) var(--ease-out);
}
```

`ProgressBar` (dashboard et communauté) et `qprog` (quiz) suivent déjà ce
modèle. En RTL, `transform-origin` passe à `right`.

## Transitions de page

- Avec l'API View Transitions, un fondu + glissement de 8 px est joué entre
  les pages. L'interception se fait dans `client/src/router.jsx`.
- Sans l'API, l'animation CSS `.page-view` prend le relais.
- `?motion=off` et `prefers-reduced-motion` désactivent les deux.
- Après navigation, le `h1` de la page reçoit le focus (`tabindex="-1"`), sans
  défilement, pour les lecteurs d'écran.

## Barre de lecture et sommaire

- `ReadingProgress` (`client/src/components/ReadingProgress.jsx`) affiche une
  barre fine en haut des pages longues. Elle utilise une animation pilotée par
  le défilement quand c'est possible, sinon un repli `requestAnimationFrame`.
- `useActiveAnchors` (`client/src/ui-hooks.js`) met en surbrillance l'entrée du
  sommaire correspondant à la section visible (fiche institution).

## Chargeur d'accueil

Le chargeur historique (`client/src/components/Intro.jsx` et ses styles dans
`App.css`) est conservé tel quel, à la demande du produit. C'est la seule
exception autorisée aux boucles décoratives.

## Désactivation

| Déclencheur | Effet |
| --- | --- |
| `prefers-reduced-motion: reduce` | Toutes les animations et transitions sont neutralisées. |
| `?motion=off` dans l'URL | Classe `waai-motion-off` sur `<html>`, tout est statique. |
| Onglet masqué | Classe `waai-motion-paused`, les animations sont en pause. |

## Fichiers clés

| Fichier | Rôle |
| --- | --- |
| `client/src/motion.jsx` | `MotionProvider`, observation, pauses, détection. |
| `client/src/motion.css` | Règles d'apparition, transitions partagées, kill switch. |
| `client/src/ui.jsx` | `Reveal`, `Counter`. |
| `client/src/ui-hooks.js` | `useInView`, `useActiveAnchors`, `useReducedMotion`. |
| `client/src/router.jsx` | View Transitions et focus après navigation. |
| `client/src/components/ReadingProgress.jsx` | Barre de progression de lecture. |

## Vérifications avant livraison

```bash
cd client
npm run lint
npm run build
```

Tester aussi à 360, 390, 768, 1024 et 1440 px, en LTR et en RTL, puis avec
`prefers-reduced-motion` activé et avec `?motion=off`.
