export const ACHIEVEMENTS = [
  {
    id: 'first_lesson',
    icon: 'book-open',
    label: { fr: 'Première leçon', ar: 'الدرس الأول' },
    description: {
      fr: 'Terminer une première leçon du parcours WAAI.',
      ar: 'إتمام الدرس الأول من مسار وعي.',
    },
  },
  {
    id: 'first_quiz',
    icon: 'brain',
    label: { fr: 'Premier quiz', ar: 'الاختبار الأول' },
    description: {
      fr: 'Compléter un premier quiz d’esprit critique.',
      ar: 'إكمال أول اختبار في التفكير النقدي.',
    },
  },
  {
    id: 'three_lessons',
    icon: 'star',
    label: { fr: 'Trois leçons', ar: 'ثلاثة دروس' },
    description: {
      fr: 'Terminer trois leçons du parcours.',
      ar: 'إتمام ثلاثة دروس من المسار.',
    },
  },
  {
    id: 'five_lessons',
    icon: 'trophy',
    label: { fr: 'Cinq leçons', ar: 'خمسة دروس' },
    description: {
      fr: 'Terminer cinq leçons du parcours.',
      ar: 'إتمام خمسة دروس من المسار.',
    },
  },
  {
    id: 'quiz_ace',
    icon: 'badge-check',
    label: { fr: 'Quiz maîtrisé', ar: 'اختبار متقن' },
    description: {
      fr: 'Obtenir au moins 80 % à un quiz.',
      ar: 'الحصول على 80٪ على الأقل في اختبار.',
    },
  },
  {
    id: 'curious_verifier',
    icon: 'search',
    label: { fr: 'Vérificateur curieux', ar: 'متحقّق فضولي' },
    description: {
      fr: 'Compléter trois quiz de vérification.',
      ar: 'إكمال ثلاثة اختبارات للتحقق.',
    },
  },
  {
    id: 'path_complete',
    icon: 'compass',
    label: { fr: 'Parcours terminé', ar: 'مسار مكتمل' },
    description: {
      fr: 'Terminer toutes les leçons d’un même parcours.',
      ar: 'إتمام جميع دروس مسار واحد.',
    },
  },
];

const ACHIEVEMENT_IDS = new Set(ACHIEVEMENTS.map((item) => item.id));

export function computeAchievementIds({
  completedCount = 0,
  quizCount = 0,
  bestQuizPercentage = 0,
  hasCompletePath = false,
} = {}) {
  const ids = [];

  if (completedCount >= 1) ids.push('first_lesson');
  if (quizCount >= 1) ids.push('first_quiz');
  if (completedCount >= 3) ids.push('three_lessons');
  if (completedCount >= 5) ids.push('five_lessons');
  if (bestQuizPercentage >= 80) ids.push('quiz_ace');
  if (quizCount >= 3) ids.push('curious_verifier');
  if (hasCompletePath) ids.push('path_complete');

  return ids;
}

export function mergeAchievements(existing = [], earned = []) {
  const current = Array.isArray(existing)
    ? existing.filter((id) => ACHIEVEMENT_IDS.has(id))
    : [];
  const next = [...current];

  for (const id of earned) {
    if (ACHIEVEMENT_IDS.has(id) && !next.includes(id)) {
      next.push(id);
    }
  }

  return { achievements: next, added: next.filter((id) => !current.includes(id)) };
}

export function achievementCatalog(earned = []) {
  const set = new Set(Array.isArray(earned) ? earned : []);

  return ACHIEVEMENTS.map((item) => ({
    ...item,
    earned: set.has(item.id),
  }));
}
