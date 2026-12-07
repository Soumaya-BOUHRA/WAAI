import Institution from '../models/Institution.js';
import { escapeRegex } from '../utils/slug.js';

const STOPWORDS = new Set([
  'a', 'au', 'aux', 'avec', 'ce', 'ces', 'cet', 'cette', 'comme', 'comment',
  'dans', 'de', 'des', 'du', 'elle', 'en', 'est', 'et', 'il', 'ils', 'je',
  'la', 'le', 'les', 'leur', 'leurs', 'ma', 'mais', 'me', 'mes', 'moi', 'mon',
  'ne', 'nos', 'notre', 'nous', 'on', 'ont', 'ou', 'où', 'par', 'pas', 'pour',
  'pourquoi', 'quand', 'que', 'quel', 'quelle', 'quelles', 'quels', 'qui',
  'sa', 'sans', 'se', 'ses', 'si', 'son', 'sont', 'sur', 'ta', 'te', 'tes',
  'toi', 'ton', 'tu', 'un', 'une', 'vos', 'votre', 'vous', 'y', 'à',
  'ما', 'ماذا', 'هو', 'هي', 'هل', 'من', 'في', 'على', 'إلى', 'الى', 'عن',
  'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'الذين', 'أن', 'إن', 'أو',
  'او', 'ثم', 'كل', 'بعض', 'كيف', 'لماذا', 'أين', 'اين', 'متى', 'أي',
  'مع', 'بين', 'قد', 'كان', 'كانت', 'يكون', 'لا', 'لم', 'لن', 'لكن',
  'حيث', 'كما', 'عند', 'حتى', 'إذا', 'اذا', 'و', 'يا', 'هنا', 'هناك',
  'نحن', 'أنت', 'انت', 'أنا', 'انا', 'هم', 'هما',
]);

function extractTerms(text) {
  if (typeof text !== 'string') return [];
  return (text.match(/[\p{L}\p{N}]+/gu) || [])
    .map((term) => term.toLowerCase())
    .filter((term) => term.length >= 2 && !STOPWORDS.has(term))
    .slice(0, 20);
}

export async function findRelevantInstitutions(
  question,
  { limit = 3, contextSlug = '' } = {},
) {
  const results = [];
  const seen = new Set();

  if (contextSlug) {
    const priority = await Institution.findOne({
      slug: contextSlug,
      status: 'published',
    }).lean();
    if (priority) {
      results.push(priority);
      seen.add(priority.slug);
    }
  }

  if (results.length >= limit) return results.slice(0, limit);

  const search = extractTerms(question).join(' ');
  let found = [];

  if (search) {
    try {
      found = await Institution.find(
        { status: 'published', $text: { $search: search } },
        { score: { $meta: 'textScore' } },
      )
        .sort({ score: { $meta: 'textScore' }, order: 1 })
        .limit(limit)
        .lean();
    } catch (error) {
      console.warn(
        '[WAAI] Recherche textuelle des fiches indisponible, repli sur regex :',
        error.message,
      );
    }
  }

  if (found.length === 0) {
    const tokens = [...new Set(extractTerms(question).filter((term) => term.length >= 4))].slice(0, 6);
    if (tokens.length > 0) {
      const or = tokens.flatMap((token) => {
        const pattern = new RegExp(escapeRegex(token), 'i');
        return [
          { 'name.fr': pattern },
          { 'name.ar': pattern },
          { 'tagline.fr': pattern },
          { 'tagline.ar': pattern },
          { 'definition.fr': pattern },
          { 'definition.ar': pattern },
        ];
      });

      found = await Institution.find({ status: 'published', $or: or })
        .sort({ order: 1 })
        .limit(limit)
        .lean();
    }
  }

  for (const institution of found) {
    if (seen.has(institution.slug)) continue;
    results.push(institution);
    seen.add(institution.slug);
    if (results.length >= limit) break;
  }

  return results;
}
