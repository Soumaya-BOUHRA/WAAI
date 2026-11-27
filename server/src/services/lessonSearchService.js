import Lesson from '../models/Lesson.js';
import { escapeRegex } from '../utils/slug.js';

const STOPWORDS = new Set([
  'a',
  'ai',
  'as',
  'au',
  'aux',
  'avec',
  'avoir',
  'ce',
  'ces',
  'cet',
  'cette',
  'combien',
  'comme',
  'comment',
  'dans',
  'de',
  'des',
  'du',
  'elle',
  'elles',
  'en',
  'est',
  'et',
  'être',
  'il',
  'ils',
  'je',
  'la',
  'le',
  'les',
  'leur',
  'leurs',
  'lui',
  'ma',
  'mais',
  'me',
  'mes',
  'moi',
  'mon',
  'ne',
  'nos',
  'notre',
  'nous',
  'on',
  'ont',
  'ou',
  'où',
  'par',
  'parle',
  'parler',
  'parlez',
  'parlons',
  'pas',
  'peut',
  'peux',
  'pour',
  'pourquoi',
  'quand',
  'que',
  'quel',
  'quelle',
  'quelles',
  'quels',
  'qui',
  'sa',
  'sans',
  'se',
  'ses',
  'si',
  'son',
  'sont',
  'sur',
  'ta',
  'te',
  'tes',
  'toi',
  'ton',
  'très',
  'tu',
  'un',
  'une',
  'vos',
  'votre',
  'vous',
  'y',
  'à',
  'ما',
  'ماذا',
  'هو',
  'هي',
  'هل',
  'من',
  'في',
  'على',
  'إلى',
  'الى',
  'عن',
  'هذا',
  'هذه',
  'ذلك',
  'تلك',
  'التي',
  'الذي',
  'الذين',
  'أن',
  'إن',
  'أو',
  'او',
  'ثم',
  'كل',
  'بعض',
  'كيف',
  'لماذا',
  'أين',
  'اين',
  'متى',
  'أي',
  'أيّ',
  'مع',
  'بين',
  'قد',
  'كان',
  'كانت',
  'يكون',
  'لا',
  'لم',
  'لن',
  'لكن',
  'حيث',
  'كما',
  'عند',
  'حتى',
  'إذا',
  'اذا',
  'و',
  'يا',
  'هنا',
  'هناك',
  'نحن',
  'أنت',
  'انت',
  'أنا',
  'انا',
  'هم',
  'هما',
  'عليه',
  'عليها',
  'فيه',
  'فيها',
  'منه',
  'منها',
  'له',
  'لها',
]);

function extractTerms(text) {
  if (typeof text !== 'string') {
    return [];
  }

  return (text.match(/[\p{L}\p{N}]+/gu) || [])
    .map((term) => term.toLowerCase())
    .filter((term) => term.length >= 2 && !STOPWORDS.has(term))
    .slice(0, 20);
}

export async function findRelevantLessons(question, { limit = 4 } = {}) {
  const search = extractTerms(question).join(' ');
  let lessons = [];

  if (search) {
    try {
      lessons = await Lesson.find(
        { status: 'published', $text: { $search: search } },
        { score: { $meta: 'textScore' } },
      )
        .sort({ score: { $meta: 'textScore' }, createdAt: 1 })
        .limit(limit)
        .lean();
    } catch (error) {
      console.warn('[WAAI] Recherche textuelle indisponible, repli sur regex :', error.message);
    }
  }

  if (lessons.length === 0) {
    const tokens = [...new Set(extractTerms(question).filter((term) => term.length >= 4))].slice(0, 6);

    if (tokens.length > 0) {
      const or = tokens.flatMap((token) => {
        const pattern = new RegExp(escapeRegex(token), 'i');
        return [
          { 'title.fr': pattern },
          { 'title.ar': pattern },
          { 'summary.fr': pattern },
          { 'summary.ar': pattern },
        ];
      });

      lessons = await Lesson.find({ status: 'published', $or: or })
        .sort({ createdAt: 1 })
        .limit(limit)
        .lean();
    }
  }

  return lessons;
}
