export const LOGO_URL =
  'https://www.designarena.ai/u/0e65ae44-99ef-4dab-a588-a230672ec313'

export const navLinks = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'institutions', label: 'Institutions' },
  { id: 'verifier', label: 'Vérifier' },
  { id: 'droits', label: 'Droits & Démarches' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'initiatives', label: 'Initiatives' },
  { id: 'methodologie', label: 'Méthodologie' },
]

export const pillars = [
  {
    id: 'institutions',
    icon: 'landmark',
    color: 'var(--navy)',
    title: 'Comprendre les institutions',
    desc: 'Parlement, gouvernement, justice, commune… qui fait quoi ?',
  },
  {
    id: 'droits',
    icon: 'scale',
    color: 'var(--red)',
    title: 'Droits & responsabilités',
    desc: 'Travail, santé, vote, démarches — tes droits au quotidien.',
  },
  {
    id: 'dossiers',
    icon: 'trending-up',
    color: '#f59e0b',
    title: 'Enjeux sociaux & éco',
    desc: 'Eau, emploi, inflation, éducation expliqués sans jargon.',
  },
  {
    id: 'verifier',
    icon: 'search',
    color: 'var(--teal)',
    title: "Vérifier l'information",
    desc: 'Repère les fake news sur WhatsApp, TikTok et Facebook.',
  },
  {
    id: 'initiatives',
    icon: 'users',
    color: '#7c3aed',
    title: 'Discuter & agir',
    desc: 'Débats respectueux et initiatives dans ta ville.',
  },
]

export const institutions = [
  {
    icon: 'file-text',
    name: 'La Constitution',
    ar: 'الدستور',
    desc: "Le texte suprême qui organise les pouvoirs et garantit les droits et libertés de tous les Marocains (2011).",
    chips: ['Droits fondamentaux', 'Séparation des pouvoirs'],
    detail:
      "<b>Rôle :</b> Définir les règles du jeu démocratique.<br><b>Pour toi :</b> Liberté d'expression, égalité, droit à l'éducation, à la santé, accès à l'information.<br><b>Exemple :</b> L'article 27 garantit le droit d'accéder aux informations détenues par l'administration (loi 31-13).",
  },
  {
    icon: 'landmark',
    name: 'Le Parlement',
    ar: 'البرلمان — النواب والمستشارين',
    desc: "Vote les lois, adopte le budget (Loi de Finances) et contrôle l'action du gouvernement.",
    chips: ['Vote des lois', 'Questions au gouvernement'],
    detail:
      "<b>2 chambres :</b> Représentants (élus directs) + Conseillers (collectivités, syndicats, professionnels).<br><b>Pour toi :</b> Tu peux suivre les débats, lire les projets de loi et interpeller ton député.<br><b>Cycle d'une loi :</b> Proposition → Commission → Vote → Publication au Bulletin Officiel.",
  },
  {
    icon: 'building',
    name: 'Le Gouvernement',
    ar: 'الحكومة',
    desc: "Met en œuvre les politiques publiques : éducation, santé, eau, emploi, via les ministères.",
    chips: ['Politiques publiques', 'Services publics'],
    detail:
      "<b>Rôle :</b> Appliquer les lois et gérer l'administration.<br><b>Pour toi :</b> Écoles, hôpitaux, programmes AMO, routes…<br><b>Contrôle :</b> Le Parlement peut questionner les ministres chaque semaine.",
  },
  {
    icon: 'scale',
    name: 'La Justice',
    ar: 'القضاء',
    desc: 'Pouvoir indépendant qui protège les droits, tranche les litiges et sanctionne selon la loi.',
    chips: ['Indépendance', 'Procès équitable'],
    detail:
      "<b>Rôle :</b> Garantir que nul n'est au-dessus de la loi.<br><b>Pour toi :</b> Tribunaux de première instance, cours d'appel, aide juridictionnelle selon conditions.<br><b>Principe :</b> Présomption d'innocence et droit à la défense.",
  },
  {
    icon: 'map-pin',
    name: 'Commune & Région',
    ar: 'الجماعة والجهة',
    desc: 'Tes élus de proximité : état civil, propreté, transport local, développement régional.',
    chips: ['État civil', 'Budget participatif'],
    detail:
      '<b>Commune :</b> Actes de naissance, autorisations, éclairage, espaces verts.<br><b>Région :</b> Développement économique, transport, formation.<br><b>Pour toi :</b> Le conseil communal est public — tu peux assister et consulter le budget !',
  },
  {
    icon: 'shield',
    name: 'Institutions de gouvernance',
    ar: 'مؤسسات الحكامة',
    desc: 'CNDH, HACA, Bank Al-Maghrib, INPPLC, HCP… elles régulent, protègent et publient des données.',
    chips: ['Droits humains', 'Données HCP', 'Anti-corruption'],
    detail:
      "<b>CNDH :</b> Droits humains. <b>HACA :</b> Audiovisuel. <b>INPPLC :</b> Lutte anti-corruption (signalement possible). <b>HCP :</b> Statistiques officielles (recensement, chômage).<br><b>Astuce WAAI :</b> Toujours vérifier un chiffre viral sur hcp.ma ou bkam.ma.",
  },
]

export const facts = [
  {
    v: 'FAUX',
    cls: 'b-faux',
    t: '“L’eau potable sera coupée dans tout le Maroc demain”',
    p: "Aucun communiqué de l'ONEE ni des régies. Message viral recyclé depuis 2022. Vérifie sur onee.ma et ta régie locale.",
    src: 'ONEE • 12 mai 2026',
  },
  {
    v: 'VRAI',
    cls: 'b-vrai',
    t: 'Les inscriptions AMO Tadamon passent par le RSU (Registre Social Unifié)',
    p: 'Confirmé : inscription RSU puis AMO via CNSS selon score. Démarche gratuite, méfie-toi des intermédiaires payants.',
    src: 'CNSS • rsu.ma',
  },
  {
    v: 'TROMPEUR',
    cls: 'b-tromp',
    t: '“Le prix du pain va doubler” — photo d’un ticket partagée 40k fois',
    p: "Photo réelle mais d'un pain spécial en boulangerie privée, pas du pain subventionné à 1,20 DH. Contexte manquant = trompeur.",
    src: 'WAAI Vérif • Enquête terrain Casa',
  },
  {
    v: 'FAUX',
    cls: 'b-faux',
    t: 'Vidéo “inondation à Agadir hier” avec images spectaculaires',
    p: "Images de 2014 en Espagne, retrouvées par recherche inversée. Toujours vérifier date et lieu d'une vidéo virale.",
    src: 'Recherche inversée • WAAI Lab',
  },
]

export const dossiers = [
  {
    cat: 'societe',
    icon: 'droplet',
    tag: 'SOCIÉTÉ • 6 MIN',
    big: 'Eau &\nSécheresse',
    grad: 'linear-gradient(135deg,#0e3b7d,#00b7ad)',
    title: 'Pourquoi le Maroc manque d’eau — et quelles solutions ?',
    desc: 'Barrages, dessalement, agriculture : les chiffres et les choix, sans alarmisme.',
  },
  {
    cat: 'eco',
    icon: 'briefcase',
    tag: 'ÉCONOMIE • 8 MIN',
    big: 'Emploi\nJeunes',
    grad: 'linear-gradient(135deg,#cd114e,#f59e0b)',
    title: 'Emploi des jeunes : comprendre le chômage et les dispositifs',
    desc: 'ANAPEC, formation pro, auto-emploi : ce qui existe vraiment et comment en bénéficier.',
  },
  {
    cat: 'societe',
    icon: 'heart-pulse',
    tag: 'SANTÉ • 5 MIN',
    big: 'AMO\nPour Tous',
    grad: 'linear-gradient(135deg,#039b7e,#0e3b7d)',
    title: 'AMO : suis-je couvert ? Comment s’inscrire pas à pas',
    desc: 'CNSS, RSU, AMO Tadamon : guide pratique avec checklist téléchargeable.',
  },
  {
    cat: 'inst',
    icon: 'landmark',
    tag: 'INSTITUTIONS • 7 MIN',
    big: 'Loi de\nFinances',
    grad: 'linear-gradient(135deg,#082a58,#7c3aed)',
    title: 'Loi de Finances 2026 : où va l’argent de l’État ?',
    desc: 'Budget, impôts, dépenses sociales visualisés en graphiques simples.',
  },
]

export const quizData = [
  {
    q: 'Tu reçois sur WhatsApp : “URGENT, partage avant suppression, 100% vrai !!!” sans source. Tu fais quoi ?',
    opts: [
      'Je partage vite à ma famille',
      'Je vérifie la source et je cherche un communiqué officiel',
      'Je partage seulement à mes amis proches',
    ],
    good: 1,
    exp: "L'urgence + “100%” + pas de source = signal rouge classique. On vérifie d'abord.",
  },
  {
    q: 'Qui vote la Loi de Finances (le budget de l’État) au Maroc ?',
    opts: ['La commune', 'Le Parlement', 'Uniquement Bank Al-Maghrib'],
    good: 1,
    exp: 'Le Parlement vote les lois, dont la Loi de Finances, après débat en commissions.',
  },
  {
    q: 'Une vidéo virale montre une inondation “hier à Agadir”. Premier réflexe ?',
    opts: [
      'Recherche inversée d’image / vérifier date et lieu',
      'Croire car la vidéo a 100k vues',
      'La republier avec un emoji',
    ],
    good: 0,
    exp: "Beaucoup de vidéos virales sont anciennes ou d'un autre pays. La popularité n'est pas une preuve.",
  },
  {
    q: 'Ta commune s’occupe principalement de…',
    opts: [
      'La politique monétaire',
      'État civil, propreté, éclairage, services de proximité',
      'Les relations internationales',
    ],
    good: 1,
    exp: 'La commune, c’est le quotidien : actes, voirie locale, espaces verts… Son budget est consultable.',
  },
  {
    q: 'Un titre dit “Les prix ont explosé de 200%” sans chiffres ni période. C’est…',
    opts: [
      'Une preuve suffisante',
      'Un titre trompeur tant qu’on n’a pas la source (ex: HCP) et la période',
      'Toujours faux',
    ],
    good: 1,
    exp: 'Un bon chiffre précise : quoi, quand, par rapport à quoi, et selon qui (HCP, Bank Al-Maghrib…).',
  },
]

export const droits = [
  {
    icon: 'vote',
    t: 'S’inscrire sur les listes électorales',
    b: "Condition : 18 ans, CNIE. Inscription auprès de la commune / listes-electorales.ma lors des périodes de révision. Voter est un droit et un devoir civique (Constitution, art. 30).",
  },
  {
    icon: 'heart-pulse',
    t: 'AMO & couverture santé',
    b: 'RSU (rsu.ma) → score social → AMO Tadamon ou AMO CNSS selon situation. Démarche gratuite. Conserve ton identifiant RSU et mets à jour tout changement familial.',
  },
  {
    icon: 'briefcase',
    t: 'Contrat de travail : tes droits de base',
    b: "Contrat écrit, salaire ≥ SMIG, CNSS, congés payés, durée légale du travail. En cas de litige : inspection du travail de ta province, puis tribunal social si besoin.",
  },
  {
    icon: 'file-text',
    t: 'Accès à l’information (Loi 31-13)',
    b: "Tu peux demander un document administratif non secret à toute administration. Demande écrite, réponse sous 15 jours (prolongeable). Refus = recours possible devant la commission dédiée.",
  },
  {
    icon: 'alert',
    t: 'Signaler une corruption (INPPLC)',
    b: "Signalement confidentiel possible auprès de l'INPPLC. Ne paie jamais un “intermédiaire” pour un service gratuit. Garde les preuves (dates, reçus).",
  },
]

export const cnieSteps = [
  'Prendre RDV sur cnie.ma',
  'Certificat de résidence (Moqaddem / Commune)',
  'Extrait d’acte de naissance récent',
  '2 photos récentes fond clair',
  'Se présenter au centre d’enregistrement',
]

export const initialInits = [
  {
    t: 'Ateliers Fact-Check dans les lycées',
    city: 'Rabat',
    cat: 'Éducation & Esprit critique',
    desc: 'Former 200 lycéens à la recherche inversée et à la méthode WAAI en 4 étapes.',
    people: 84,
    goal: 120,
    likes: 132,
  },
  {
    t: 'Mon Quartier Propre — Hay Mohammadi',
    city: 'Casablanca',
    cat: 'Environnement & Quartier',
    desc: 'Nettoyage mensuel + tri, avec la commune et les associations du quartier.',
    people: 57,
    goal: 80,
    likes: 98,
  },
  {
    t: 'Aide aux démarches AMO / RSU pour seniors',
    city: 'Agadir',
    cat: 'Solidarité & Santé',
    desc: 'Des jeunes bénévoles aident les personnes âgées à s’inscrire au RSU gratuitement.',
    people: 33,
    goal: 50,
    likes: 76,
  },
  {
    t: 'Club Lecture & Débat — Bibliothèque municipale',
    city: 'Tanger',
    cat: 'Culture & Jeunesse',
    desc: 'Un livre, un débat respectueux chaque samedi. Thème du mois : comprendre l’économie.',
    people: 41,
    goal: 60,
    likes: 64,
  },
]

export const initCategories = [
  'Éducation & Esprit critique',
  'Environnement & Quartier',
  'Solidarité & Santé',
  'Culture & Jeunesse',
]

export const claimCategories = [
  'WhatsApp / Message transféré',
  'TikTok / Vidéo virale',
  "Site d'info / Article",
  'Publication Facebook',
]

export const analysisChecks = [
  {
    re: /urgent|partage avant|suppression|on vous cache|secret|100%|!!!/i,
    msg: 'Langage d’urgence et de complot (“partage avant suppression”, “100%”)',
    good: false,
  },
  {
    re: /un ami|mon cousin|on m a dit|transf[ée]r[ée]/i,
    msg: 'Source anonyme ou “un ami m’a dit” — non vérifiable',
    good: false,
  },
  {
    re: /partout|tous|jamais|toujours|demain/i,
    msg: 'Affirmation absolue sans date, lieu précis ni source officielle',
    good: false,
  },
  {
    re: /http|onee|hcp|cnss|gouv\.ma|source officielle/i,
    msg: 'Présence d’une source identifiable (bon signe)',
    good: true,
  },
]
