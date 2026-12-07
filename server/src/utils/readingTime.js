const WORDS_PER_MINUTE = 200;

function countWords(text) {
  if (typeof text !== 'string' || !text.trim()) return 0;
  return (text.match(/[\p{L}\p{N}]+/gu) || []).length;
}

function minutesFor(text) {
  const words = countWords(text);
  if (words === 0) return 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

function joinLocalized(value) {
  if (!value) return '';
  return `${value.fr || ''} ${value.ar || ''}`.trim();
}

export function institutionReadingMinutes(institution) {
  if (!institution) return { fr: 1, ar: 1 };

  const blocksFr = [
    joinLocalized({ fr: institution.definition?.fr }),
    joinLocalized({ fr: institution.role?.fr }),
    joinLocalized({ fr: institution.stakes?.fr }),
    joinLocalized({ fr: institution.limits?.fr }),
    ...(institution.topics || []).map((topic) => topic.body?.fr || ''),
    ...(institution.keyTerms || []).map((term) => term.meaning?.fr || ''),
  ];
  const blocksAr = [
    joinLocalized({ ar: institution.definition?.ar }),
    joinLocalized({ ar: institution.role?.ar }),
    joinLocalized({ ar: institution.stakes?.ar }),
    joinLocalized({ ar: institution.limits?.ar }),
    ...(institution.topics || []).map((topic) => topic.body?.ar || ''),
    ...(institution.keyTerms || []).map((term) => term.meaning?.ar || ''),
  ];

  const fr = minutesFor(blocksFr.join(' '));
  const ar = minutesFor(blocksAr.join(' '));

  return {
    fr: fr || ar || 1,
    ar: ar || fr || 1,
  };
}

export function lessonReadingMinutes(lesson) {
  if (!lesson) return { fr: 1, ar: 1 };
  const fr = minutesFor(`${lesson.title?.fr || ''} ${lesson.summary?.fr || ''} ${lesson.body?.fr || ''}`);
  const ar = minutesFor(`${lesson.title?.ar || ''} ${lesson.summary?.ar || ''} ${lesson.body?.ar || ''}`);
  return {
    fr: fr || ar || 1,
    ar: ar || fr || 1,
  };
}
