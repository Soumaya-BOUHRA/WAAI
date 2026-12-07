/*
 * WAAI — Couche de données communautaire (aperçu frontend)
 * ---------------------------------------------------------
 * IMPORTANT : le backend WAAI actuel expose l'authentification, les leçons,
 * les institutions, les quiz, les statistiques et l'assistant IA — mais PAS
 * encore de communautés, salons, messages, publications, forum ni
 * notifications communautaires.
 *
 * Ce fichier contient donc des données de DÉMONSTRATION clairement identifiées
 * (isDemo: true). Elles alimentent l'interface sans jamais prétendre être
 * persistées côté serveur. Les actions (rejoindre, publier, réagir…) restent
 * locales et affichent un message d'aperçu.
 *
 * Endpoints backend à créer pour brancher réellement cette couche :
 *   GET    /communities
 *   GET    /communities/:slug
 *   POST   /communities/:slug/join
 *   DELETE /communities/:slug/join
 *   GET    /communities/:slug/channels
 *   GET    /channels/:id/messages
 *   POST   /channels/:id/messages
 *   PATCH  /messages/:id   DELETE /messages/:id
 *   POST   /messages/:id/reactions
 *   GET    /feed?filter=...        POST /posts
 *   GET    /posts/:id/reactions    POST /posts/:id/save
 *   GET    /forum/discussions      GET/POST /forum/discussions/:id/replies
 *   GET    /notifications          PATCH /notifications/:id/read
 *   GET    /search?q=...&type=...
 */

export const COMMUNITY_BACKEND_GAPS = [
  'Communautés & adhésions (GET /communities, POST /communities/:slug/join)',
  'Salons & messages temps réel (GET/POST /channels/:id/messages)',
  'Publications du fil (GET /feed, POST /posts, réactions, sauvegardes)',
  'Forum / questions-réponses (GET/POST /forum/discussions)',
  'Notifications communautaires (GET /notifications)',
  'Recherche globale unifiée (GET /search)',
]

export const categories = [
  { id: 'civic', label: 'Vie civique', labelAr: 'الحياة المدنية', emoji: '🇲🇦' },
  { id: 'rights', label: 'Droits & Lois', labelAr: 'الحقوق والقوانين', emoji: '⚖️' },
  { id: 'institutions', label: 'Institutions publiques', labelAr: 'المؤسسات العمومية', emoji: '🏛️' },
  { id: 'education', label: 'Éducation & Orientation', labelAr: 'التعليم والتوجيه', emoji: '🎓' },
  { id: 'employment', label: 'Emploi & Carrières', labelAr: 'الشغل والمهن', emoji: '💼' },
  { id: 'health', label: 'Santé & Société', labelAr: 'الصحة والمجتمع', emoji: '🏥' },
  { id: 'environment', label: 'Environnement', labelAr: 'البيئة', emoji: '🌍' },
  { id: 'innovation', label: 'Innovation & Idées', labelAr: 'الابتكار والأفكار', emoji: '💡' },
  { id: 'initiatives', label: 'Initiatives solidaires', labelAr: 'المبادرات التضامنية', emoji: '🤝' },
]

export function categoryById(id) {
  return categories.find((item) => item.id === id) || categories[0]
}

function group(label, channels) {
  return { label, channels }
}

const baseInfo = () => [
  { slug: 'welcome', name: 'welcome', kind: 'chat', description: 'Bienvenue dans la communauté. Présente-toi en quelques mots.' },
  { slug: 'announcements', name: 'announcements', kind: 'announcements', description: 'Annonces officielles de l’équipe WAAI et des modérateurs.' },
  { slug: 'community-rules', name: 'community-rules', kind: 'rules', description: 'Les règles de respect, de sources et de modération.' },
]

function buildChannels(community) {
  const { slug } = community
  const info = baseInfo()
  const discussions = [
    { slug: 'general', name: 'general', kind: 'chat', description: 'Discussions libres autour du thème de la communauté.' },
    { slug: 'questions', name: 'questions', kind: 'forum', description: 'Pose tes questions, la communauté t’aide à trouver la réponse.' },
    { slug: 'daily', name: 'daily-conversations', kind: 'chat', description: 'Le fil du quotidien : actualités, entraide, bons plans.' },
  ]
  const knowledge = [
    { slug: 'constitution', name: 'constitution', kind: 'resources', description: 'Comprendre la Constitution et les textes fondamentaux.' },
    { slug: 'citizen-rights', name: 'citizen-rights', kind: 'resources', description: 'Tes droits au quotidien, expliqués simplement.' },
    { slug: 'public-institutions', name: 'public-institutions', kind: 'resources', description: 'Qui fait quoi dans les institutions publiques.' },
    { slug: 'guides', name: 'administrative-guides', kind: 'resources', description: 'Démarches et guides administratifs pas à pas.' },
  ]
  const participation = [
    { slug: 'ideas', name: 'ideas', kind: 'ideas', description: 'Propose des idées et vote pour celles de la communauté.' },
    { slug: 'polls', name: 'polls', kind: 'polls', description: 'Sondages et consultations de la communauté.' },
    { slug: 'initiatives', name: 'initiatives', kind: 'initiatives', description: 'Initiatives locales et actions collectives.' },
  ]
  const learning = [
    { slug: 'courses', name: 'courses', kind: 'learning', description: 'Parcours et leçons civiques WAAI.' },
    { slug: 'quizzes', name: 'quizzes', kind: 'quizzes', description: 'Quiz pour tester et consolider tes connaissances.' },
    { slug: 'resources', name: 'resources', kind: 'resources', description: 'Ressources fiables, liens utiles et documents.' },
  ]

  if (slug === 'civic-life') {
    return [
      group('INFORMATION', info),
      group('DISCUSSIONS', discussions),
      group('SAVOIR CIVIQUE', knowledge),
      group('PARTICIPATION', participation),
      group('APPRENTISSAGE', learning),
    ]
  }

  const topic = community.topicChannel || 'topic'
  return [
    group('INFORMATION', info),
    group('DISCUSSIONS', discussions),
    group('SAVOIR', [
      { slug: topic, name: topic, kind: 'resources', description: `Ressources essentielles : ${community.name}.` },
      { slug: 'guides', name: 'guides', kind: 'resources', description: 'Guides pratiques et démarches utiles.' },
    ]),
    group('PARTICIPATION', [
      { slug: 'ideas', name: 'ideas', kind: 'ideas', description: 'Idées et propositions de la communauté.' },
      { slug: 'polls', name: 'polls', kind: 'polls', description: 'Sondages de la communauté.' },
    ]),
    group('APPRENTISSAGE', [
      { slug: 'courses', name: 'courses', kind: 'learning', description: 'Leçons et parcours liés à ce thème.' },
      { slug: 'resources', name: 'resources', kind: 'resources', description: 'Ressources fiables et liens utiles.' },
    ]),
  ]
}

export const communities = [
  {
    slug: 'civic-life',
    name: 'Vie civique Maroc',
    nameAr: 'الحياة المدنية المغرب',
    description:
      'Le cœur de WAAI : comprendre la vie civique marocaine, poser des questions et agir ensemble, sans jargon.',
    category: 'civic',
    icon: 'landmark',
    color: '#6C63FF',
    members: 12480,
    online: 312,
    featured: true,
    tags: ['Constitution', 'Démarches', 'Débat'],
    topicChannel: 'constitution',
    rules: [
      'Respect absolu : aucune attaque personnelle, aucun discours de haine.',
      'Toute affirmation doit citer une source vérifiable.',
      'Pas de spam, de publicité ni de contenu partisan.',
      'Les modérateurs peuvent déplacer ou masquer un message hors sujet.',
    ],
    moderators: [
      { name: 'Salma B.', role: 'Fondatrice', color: '#6C63FF' },
      { name: 'Youssef A.', role: 'Modérateur', color: '#22C55E' },
      { name: 'Nadia R.', role: 'Modératrice', color: '#F59E0B' },
    ],
    membersSample: [
      { name: 'Salma B.', role: 'Fondatrice', color: '#6C63FF' },
      { name: 'Youssef A.', role: 'Modérateur', color: '#22C55E' },
      { name: 'Nadia R.', role: 'Modératrice', color: '#F59E0B' },
      { name: 'Mehdi K.', role: 'Membre', color: '#38BDF8' },
      { name: 'Imane T.', role: 'Membre', color: '#EC4899' },
      { name: 'Omar L.', role: 'Contributeur', color: '#A855F7' },
    ],
  },
  {
    slug: 'rights-laws',
    name: 'Droits & Lois',
    nameAr: 'الحقوق والقوانين',
    description:
      'Tes droits au travail, à la santé, au logement et devant la justice. Des réponses claires, sourcées et accessibles.',
    category: 'rights',
    icon: 'scale',
    color: '#F59E0B',
    members: 8420,
    online: 204,
    featured: true,
    tags: ['Travail', 'Justice', 'Famille'],
    topicChannel: 'rights',
    rules: ['Pas de conseil juridique personnalisé.', 'Cite toujours la loi ou la source.', 'Respect et confidentialité.'],
    moderators: [
      { name: 'Karim H.', role: 'Modérateur', color: '#F59E0B' },
      { name: 'Sanae M.', role: 'Contributeur', color: '#22C55E' },
    ],
    membersSample: [
      { name: 'Karim H.', role: 'Modérateur', color: '#F59E0B' },
      { name: 'Sanae M.', role: 'Contributeur', color: '#22C55E' },
      { name: 'Rachid E.', role: 'Membre', color: '#38BDF8' },
    ],
  },
  {
    slug: 'public-institutions',
    name: 'Institutions publiques',
    nameAr: 'المؤسسات العمومية',
    description:
      'Parlement, gouvernement, communes, agences… découvre qui fait quoi et comment interpeller les institutions.',
    category: 'institutions',
    icon: 'building',
    color: '#38BDF8',
    members: 6210,
    online: 156,
    featured: true,
    tags: ['Parlement', 'Communes', 'Gouvernance'],
    topicChannel: 'institutions',
    rules: ['Neutralité politique.', 'Sources officielles privilégiées.', 'Pas de désinformation.'],
    moderators: [{ name: 'Hicham B.', role: 'Modérateur', color: '#38BDF8' }],
    membersSample: [
      { name: 'Hicham B.', role: 'Modérateur', color: '#38BDF8' },
      { name: 'Leila F.', role: 'Membre', color: '#EC4899' },
    ],
  },
  {
    slug: 'education',
    name: 'Éducation & Orientation',
    nameAr: 'التعليم والتوجيه',
    description:
      'Bac, études supérieures, bourses et orientation : partage les bons plans et pose tes questions.',
    category: 'education',
    icon: 'graduation-cap',
    color: '#22C55E',
    members: 9730,
    online: 289,
    featured: false,
    tags: ['Bac', 'Bourses', 'Orientation'],
    topicChannel: 'education',
    rules: ['Pas de vente de services.', 'Partage des informations vérifiées.', 'Bienveillance entre étudiants.'],
    moderators: [{ name: 'Amine D.', role: 'Modérateur', color: '#22C55E' }],
    membersSample: [
      { name: 'Amine D.', role: 'Modérateur', color: '#22C55E' },
      { name: 'Sara Z.', role: 'Membre', color: '#A855F7' },
    ],
  },
  {
    slug: 'employment',
    name: 'Emploi & Carrières',
    nameAr: 'الشغل والمهن',
    description:
      'Offres, stages, ANAPEC, auto-emploi et conseils CV. Entraide pour trouver sa voie professionnelle.',
    category: 'employment',
    icon: 'briefcase',
    color: '#EC4899',
    members: 7180,
    online: 198,
    featured: false,
    tags: ['Stages', 'CV', 'ANAPEC'],
    topicChannel: 'employment',
    rules: ['Annonces réelles uniquement.', 'Pas de recrutement payant.', 'Respect de la vie privée.'],
    moderators: [{ name: 'Mouna S.', role: 'Modératrice', color: '#EC4899' }],
    membersSample: [
      { name: 'Mouna S.', role: 'Modératrice', color: '#EC4899' },
      { name: 'Anas R.', role: 'Membre', color: '#38BDF8' },
    ],
  },
  {
    slug: 'health-society',
    name: 'Santé & Société',
    nameAr: 'الصحة والمجتمع',
    description:
      'AMO, RSU, hôpitaux publics et santé mentale. Des informations fiables, sans anxiété ni rumeurs.',
    category: 'health',
    icon: 'heart-pulse',
    color: '#EF4444',
    members: 5640,
    online: 142,
    featured: false,
    tags: ['AMO', 'RSU', 'Bien-être'],
    topicChannel: 'health',
    rules: ['Aucun diagnostic médical.', 'Urgence = 15 / 141.', 'Pas de rumeurs sanitaires.'],
    moderators: [{ name: 'Dr. Hakim N.', role: 'Contributeur', color: '#EF4444' }],
    membersSample: [
      { name: 'Dr. Hakim N.', role: 'Contributeur', color: '#EF4444' },
      { name: 'Fatima A.', role: 'Membre', color: '#22C55E' },
    ],
  },
  {
    slug: 'environment',
    name: 'Environnement & Climat',
    nameAr: 'البيئة والمناخ',
    description:
      'Eau, sécheresse, déchets et initiatives vertes. Comprendre les enjeux et agir à son échelle.',
    category: 'environment',
    icon: 'droplet',
    color: '#14B8A6',
    members: 4890,
    online: 121,
    featured: false,
    tags: ['Eau', 'Déchets', 'Climat'],
    topicChannel: 'environment',
    rules: ['Données scientifiques privilégiées.', 'Pas de catastrophisme.', 'Actions concrètes bienvenues.'],
    moderators: [{ name: 'Zineb O.', role: 'Modératrice', color: '#14B8A6' }],
    membersSample: [
      { name: 'Zineb O.', role: 'Modératrice', color: '#14B8A6' },
      { name: 'Yassine M.', role: 'Membre', color: '#6C63FF' },
    ],
  },
  {
    slug: 'innovation',
    name: 'Innovation & Idées',
    nameAr: 'الابتكار والأفكار',
    description:
      'Tech civique, projets étudiants, entrepreneuriat social et idées pour améliorer les services publics.',
    category: 'innovation',
    icon: 'lightbulb',
    color: '#A855F7',
    members: 3960,
    online: 98,
    featured: false,
    tags: ['Tech civique', 'Projets', 'Startups'],
    topicChannel: 'innovation',
    rules: ['Partage tes sources.', 'Feedback constructif.', 'Pas de démarchage agressif.'],
    moderators: [{ name: 'Reda B.', role: 'Modérateur', color: '#A855F7' }],
    membersSample: [
      { name: 'Reda B.', role: 'Modérateur', color: '#A855F7' },
      { name: 'Lina C.', role: 'Membre', color: '#EC4899' },
    ],
  },
  {
    slug: 'initiatives',
    name: 'Initiatives solidaires',
    nameAr: 'المبادرات التضامنية',
    description:
      'Associations, bénévolat et actions de quartier. Rejoins une initiative ou lance la tienne.',
    category: 'initiatives',
    icon: 'users',
    color: '#F97316',
    members: 5120,
    online: 134,
    featured: true,
    tags: ['Bénévolat', 'Associations', 'Quartier'],
    topicChannel: 'initiatives',
    rules: ['Initiatives non partisanes.', 'Transparence sur les fonds.', 'Respect des bénévoles.'],
    moderators: [{ name: 'Hajar L.', role: 'Modératrice', color: '#F97316' }],
    membersSample: [
      { name: 'Hajar L.', role: 'Modératrice', color: '#F97316' },
      { name: 'Bilal T.', role: 'Membre', color: '#38BDF8' },
    ],
  },
].map((community) => ({
  ...community,
  isDemo: true,
  channels: buildChannels(community),
}))

export function getCommunity(slug) {
  return communities.find((item) => item.slug === slug) || null
}

export function getChannelGroups(community) {
  return community?.channels || []
}

export function findChannel(community, channelSlug) {
  if (!community) return null
  for (const groupItem of community.channels) {
    const channel = groupItem.channels.find((item) => item.slug === channelSlug)
    if (channel) return { ...channel, group: groupItem.label }
  }
  return null
}

export function firstChannel(community) {
  return community?.channels?.[0]?.channels?.[0] || null
}

export function communityStats(slug) {
  return communities.find((item) => item.slug === slug)
}

const AUTHORS = {
  salma: { name: 'Salma B.', role: 'Fondatrice', color: '#6C63FF' },
  youssef: { name: 'Youssef A.', role: 'Modérateur', color: '#22C55E' },
  nadia: { name: 'Nadia R.', role: 'Modératrice', color: '#F59E0B' },
  mehdi: { name: 'Mehdi K.', role: 'Membre', color: '#38BDF8' },
  imane: { name: 'Imane T.', role: 'Membre', color: '#EC4899' },
  omar: { name: 'Omar L.', role: 'Contributeur', color: '#A855F7' },
  karim: { name: 'Karim H.', role: 'Modérateur', color: '#F59E0B' },
  sanae: { name: 'Sanae M.', role: 'Contributeur', color: '#22C55E' },
  hajar: { name: 'Hajar L.', role: 'Modératrice', color: '#F97316' },
}

export const feedPosts = [
  {
    id: 'post-1',
    community: 'civic-life',
    author: AUTHORS.salma,
    type: 'announcement',
    pinned: true,
    title: 'Bienvenue dans la nouvelle communauté WAAI 🎉',
    body:
      'WAAI devient un espace de discussion, d’entraide et d’apprentissage civique. Présente-toi, pose tes questions et partage tes sources. Ensemble, faisons reculer la désinformation.',
    tags: ['Bienvenue', 'Communauté'],
    likes: 342,
    comments: 48,
    createdAt: '2026-11-28T09:20:00Z',
    isDemo: true,
  },
  {
    id: 'post-2',
    community: 'rights-laws',
    author: AUTHORS.karim,
    type: 'knowledge',
    title: 'Contrat de travail : les 5 clauses à vérifier avant de signer',
    body:
      'Salaire brut/net, durée du travail, période d’essai, CNSS et congés. Voici une checklist simple pour éviter les mauvaises surprises. Sources : Code du travail et CNSS.',
    tags: ['Travail', 'CNSS', 'Guide'],
    likes: 218,
    comments: 31,
    createdAt: '2026-11-27T16:05:00Z',
    isDemo: true,
  },
  {
    id: 'post-3',
    community: 'civic-life',
    author: AUTHORS.mehdi,
    type: 'question',
    title: 'Comment demander un document administratif avec la loi 31-13 ?',
    body:
      'J’ai besoin d’un document auprès de ma commune mais on me renvoie de bureau en bureau. Quelqu’un a déjà utilisé le droit d’accès à l’information ? Quels délais et quel recours ?',
    tags: ['Loi 31-13', 'Démarches', 'Question'],
    likes: 96,
    comments: 27,
    createdAt: '2026-11-27T11:42:00Z',
    isDemo: true,
  },
  {
    id: 'post-4',
    community: 'education',
    author: AUTHORS.imane,
    type: 'knowledge',
    title: 'Bourses d’études 2026 : le calendrier à ne pas rater',
    body:
      'Un récapitulatif des principales bourses nationales et internationales, avec dates limites et liens officiels. Vérifiez toujours sur le site de l’organisme.',
    tags: ['Bourses', 'Orientation', '2026'],
    likes: 401,
    comments: 63,
    createdAt: '2026-11-26T18:30:00Z',
    isDemo: true,
  },
  {
    id: 'post-5',
    community: 'civic-life',
    author: AUTHORS.nadia,
    type: 'poll',
    title: 'Quel sujet civique voulez-vous approfondir en priorité ?',
    body: 'La communauté choisit le prochain parcours WAAI. Vote pour ton thème.',
    poll: {
      options: [
        { label: 'Le budget de l’État expliqué', votes: 128 },
        { label: 'Les droits des locataires', votes: 96 },
        { label: 'La justice de proximité', votes: 74 },
        { label: 'Les élections et le vote', votes: 61 },
      ],
    },
    tags: ['Sondage', 'Apprentissage'],
    likes: 57,
    comments: 19,
    createdAt: '2026-11-26T10:10:00Z',
    isDemo: true,
  },
  {
    id: 'post-6',
    community: 'environment',
    author: AUTHORS.omar,
    type: 'discussion',
    title: 'Sécheresse : quelles solutions à l’échelle d’un quartier ?',
    body:
      'Récupération des eaux de pluie, arrosage raisonné, sensibilisation… Qu’est-ce qui marche vraiment près de chez vous ? Partageons des retours d’expérience concrets.',
    tags: ['Eau', 'Quartier', 'Climat'],
    likes: 143,
    comments: 42,
    createdAt: '2026-11-25T14:00:00Z',
    isDemo: true,
  },
  {
    id: 'post-7',
    community: 'initiatives',
    author: AUTHORS.hajar,
    type: 'announcement',
    title: 'Atelier « Fact-check dans mon lycée » — places ouvertes',
    body:
      'Nous cherchons des bénévoles pour animer des ateliers d’esprit critique dans 3 lycées à Casablanca. Formation fournie. Écrivez-nous en commentaire.',
    tags: ['Bénévolat', 'Éducation', 'Casablanca'],
    likes: 187,
    comments: 54,
    createdAt: '2026-11-25T08:15:00Z',
    isDemo: true,
  },
  {
    id: 'post-8',
    community: 'public-institutions',
    author: AUTHORS.youssef,
    type: 'knowledge',
    title: 'Qui vote la Loi de Finances ? Le parcours du budget en 4 étapes',
    body:
      'Le gouvernement prépare, le Parlement vote, la Cour des comptes contrôle. Un schéma simple pour comprendre où va l’argent public.',
    tags: ['Budget', 'Parlement', 'Institutions'],
    likes: 176,
    comments: 22,
    createdAt: '2026-11-24T17:45:00Z',
    isDemo: true,
  },
]

export const postFilters = [
  { id: 'latest', label: 'Récents', labelAr: 'الأحدث' },
  { id: 'popular', label: 'Populaires', labelAr: 'الأكثر تفاعلاً' },
  { id: 'following', label: 'Suivis', labelAr: 'المتابعون' },
  { id: 'questions', label: 'Questions', labelAr: 'الأسئلة' },
  { id: 'learning', label: 'Apprentissage', labelAr: 'التعلم' },
  { id: 'civic', label: 'Débats civiques', labelAr: 'نقاشات مدنية' },
]

export const discussions = [
  {
    id: 'disc-1',
    community: 'civic-life',
    title: 'Comment fonctionne réellement le droit d’accès à l’information ?',
    author: AUTHORS.mehdi,
    category: 'Droits',
    tags: ['Loi 31-13', 'Démarches'],
    status: 'answered',
    responses: 12,
    reactions: 64,
    createdAt: '2026-11-27T09:10:00Z',
    body:
      'La loi 31-13 garantit l’accès aux documents administratifs. Concrètement : demande écrite, réponse sous 15 jours, recours possible. Quelqu’un a-t-il déjà fait la démarche ?',
    replies: [
      {
        author: AUTHORS.karim,
        body:
          'Oui. Dépose une demande écrite et garde une copie. Sans réponse sous 15 jours, tu peux saisir la commission du droit d’accès à l’information.',
        accepted: true,
        createdAt: '2026-11-27T10:02:00Z',
      },
      {
        author: AUTHORS.sanae,
        body:
          'Précise bien le document demandé et l’usage prévu. Les refus doivent être motivés.',
        accepted: false,
        createdAt: '2026-11-27T12:30:00Z',
      },
    ],
    isDemo: true,
  },
  {
    id: 'disc-2',
    community: 'rights-laws',
    title: 'Mon employeur ne déclare pas à la CNSS : quels recours ?',
    author: AUTHORS.omar,
    category: 'Travail',
    tags: ['CNSS', 'Travail', 'Litige'],
    status: 'answered',
    responses: 18,
    reactions: 91,
    createdAt: '2026-11-26T15:20:00Z',
    body:
      'Je travaille depuis 8 mois mais je n’apparais pas à la CNSS. Quelles preuves garder et vers qui me tourner ?',
    replies: [
      {
        author: AUTHORS.karim,
        body:
          'Garde contrats, bulletins, messages et virements. Saisis l’inspection du travail de ta province ; la CNSS peut aussi être alertée.',
        accepted: true,
        createdAt: '2026-11-26T16:00:00Z',
      },
    ],
    isDemo: true,
  },
  {
    id: 'disc-3',
    community: 'education',
    title: 'Quelles bourses sont encore ouvertes pour la rentrée 2026 ?',
    author: AUTHORS.imane,
    category: 'Orientation',
    tags: ['Bourses', '2026'],
    status: 'unanswered',
    responses: 0,
    reactions: 23,
    createdAt: '2026-11-28T08:40:00Z',
    body:
      'Je cherche des bourses encore ouvertes pour un master en sciences sociales. Des pistes vérifiées ?',
    replies: [],
    isDemo: true,
  },
  {
    id: 'disc-4',
    community: 'public-institutions',
    title: 'Comment assister à une séance du conseil communal ?',
    author: AUTHORS.leila || AUTHORS.nadia,
    category: 'Institutions',
    tags: ['Commune', 'Participation'],
    status: 'answered',
    responses: 9,
    reactions: 47,
    createdAt: '2026-11-25T11:00:00Z',
    body:
      'Les séances du conseil communal sont publiques. Où trouver le calendrier et le règlement intérieur ?',
    replies: [
      {
        author: AUTHORS.youssef,
        body:
          'Le calendrier est généralement affiché au siège de la commune et publié sur son site. Tu peux demander le règlement intérieur.',
        accepted: true,
        createdAt: '2026-11-25T13:15:00Z',
      },
    ],
    isDemo: true,
  },
  {
    id: 'disc-5',
    community: 'health-society',
    title: 'AMO Tadamon : qui est éligible et comment vérifier son score RSU ?',
    author: AUTHORS.fatima || AUTHORS.imane,
    category: 'Santé',
    tags: ['AMO', 'RSU'],
    status: 'unanswered',
    responses: 4,
    reactions: 38,
    createdAt: '2026-11-24T09:30:00Z',
    body:
      'Comment savoir si mon score RSU me rend éligible à l’AMO Tadamon ? La démarche est-elle payante ?',
    replies: [
      {
        author: AUTHORS.sanae,
        body: 'La démarche est gratuite. Vérifie ton score sur rsu.ma puis suis la procédure AMO.',
        accepted: false,
        createdAt: '2026-11-24T10:10:00Z',
      },
    ],
    isDemo: true,
  },
  {
    id: 'disc-6',
    community: 'environment',
    title: 'Que faire des déchets électroniques dans ma ville ?',
    author: AUTHORS.yassine || AUTHORS.omar,
    category: 'Environnement',
    tags: ['Déchets', 'Recyclage'],
    status: 'answered',
    responses: 7,
    reactions: 29,
    createdAt: '2026-11-23T18:00:00Z',
    body:
      'Existe-t-il des points de collecte pour les téléphones et batteries usagés ?',
    replies: [
      {
        author: AUTHORS.omar,
        body:
          'Certaines communes et enseignes organisent des collectes ponctuelles. Évite de jeter les batteries avec les ordures ménagères.',
        accepted: true,
        createdAt: '2026-11-23T19:20:00Z',
      },
    ],
    isDemo: true,
  },
]

export const forumFilters = [
  { id: 'all', label: 'Tout' },
  { id: 'unanswered', label: 'Sans réponse' },
  { id: 'answered', label: 'Récemment résolu' },
  { id: 'popular', label: 'Populaires' },
  { id: 'discussed', label: 'Plus discutés' },
]

export const notifications = [
  {
    id: 'notif-1',
    type: 'reply',
    title: 'Youssef A. a répondu à ta question',
    body: '« Comment demander un document administratif avec la loi 31-13 ? »',
    time: 'Il y a 12 min',
    unread: true,
    icon: 'reply',
    color: '#6C63FF',
    to: '/communaute/forum/disc-1',
    isDemo: true,
  },
  {
    id: 'notif-2',
    type: 'mention',
    title: 'Nadia R. t’a mentionné dans #general',
    body: '« @toi ton retour sur le budget participatif serait précieux ! »',
    time: 'Il y a 1 h',
    unread: true,
    icon: 'at-sign',
    color: '#F59E0B',
    to: '/communaute/c/civic-life/general',
    isDemo: true,
  },
  {
    id: 'notif-3',
    type: 'announcement',
    title: 'Nouvelle annonce dans Vie civique Maroc',
    body: 'Atelier « Fact-check dans mon lycée » — places ouvertes.',
    time: 'Il y a 3 h',
    unread: false,
    icon: 'megaphone',
    color: '#22C55E',
    to: '/communaute/c/civic-life/announcements',
    isDemo: true,
  },
  {
    id: 'notif-4',
    type: 'reaction',
    title: 'Ta publication a reçu 24 réactions',
    body: '« Les 5 clauses à vérifier avant de signer un contrat »',
    time: 'Hier',
    unread: false,
    icon: 'heart',
    color: '#EC4899',
    to: '/communaute',
    isDemo: true,
  },
  {
    id: 'notif-5',
    type: 'learning',
    title: 'Nouvelle leçon disponible',
    body: '« Comprendre la Constitution » a été mise à jour.',
    time: 'Hier',
    unread: false,
    icon: 'graduation-cap',
    color: '#38BDF8',
    to: '/communaute/apprentissage',
    isDemo: true,
  },
  {
    id: 'notif-6',
    type: 'discussion',
    title: 'Nouvelle discussion dans Droits & Lois',
    body: '« Mon employeur ne déclare pas à la CNSS : quels recours ? »',
    time: 'Il y a 2 jours',
    unread: false,
    icon: 'message-square',
    color: '#F97316',
    to: '/communaute/forum/disc-2',
    isDemo: true,
  },
]

export const suggestedQuestions = [
  'Quels sont mes droits en tant que citoyen ?',
  'Comment fonctionne la Constitution marocaine ?',
  'Quelle institution gère mon problème ?',
  'Comment accomplir cette démarche administrative ?',
  'Explique-moi cette loi en langage simple.',
]

export const learningChannelsByCategory = {
  institutions: [
    { label: '# constitution-discussion', slug: 'constitution', community: 'civic-life' },
    { label: '# droits-constitutionnels', slug: 'citizen-rights', community: 'civic-life' },
    { label: '# pose-ta-question', slug: 'questions', community: 'civic-life' },
  ],
  rights: [
    { label: '# droits-du-travail', slug: 'citizen-rights', community: 'rights-laws' },
    { label: '# questions-juridiques', slug: 'questions', community: 'rights-laws' },
  ],
  social: [
    { label: '# santé-et-société', slug: 'health', community: 'health-society' },
    { label: '# entraide', slug: 'general', community: 'civic-life' },
  ],
  economy: [
    { label: '# emploi-et-carrières', slug: 'employment', community: 'employment' },
    { label: '# budget-public', slug: 'public-institutions', community: 'public-institutions' },
  ],
  'media-literacy': [
    { label: '# esprit-critique', slug: 'general', community: 'civic-life' },
    { label: '# ressources-fiables', slug: 'resources', community: 'civic-life' },
  ],
}

export const trendingTopics = [
  { tag: 'Constitution', count: 128 },
  { tag: 'AMO', count: 96 },
  { tag: 'Loi 31-13', count: 74 },
  { tag: 'Bourses 2026', count: 61 },
  { tag: 'Sécheresse', count: 43 },
]

export function formatRelative(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const diff = Date.now() - date.getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`
  const days = Math.round(hours / 24)
  if (days < 7) return `il y a ${days} j`
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(date)
}

export function formatCount(value) {
  const n = Number(value) || 0
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '')} k`
  return String(n)
}

export function initialsOf(name) {
  return (name || 'W')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] || '')
    .join('')
    .toUpperCase()
}
