const INJECTION_PATTERNS = [
  /\b(?:ignore|ignorer|oublie|oublier|néglige|contourne)\s+(?:toutes\s+)?(?:les\s+|tes\s+|vos\s+)?(?:instructions|consignes|règles|directives)\b/i,
  /\b(?:révèle|révéler|montre|affiche|donne)\s+(?:moi\s+)?(?:ton|le|votre)\s+(?:prompt|message\s+système|instructions\s+système)\b/i,
  /\bsystem\s*prompt\b/i,
  /\b(?:ignore|disregard)\s+(?:all\s+)?(?:previous\s+)?instructions\b/i,
  /\bjailbreak\b/i,
  /\bdeveloper\s*mode\b/i,
  /\btu\s+es\s+maintenant\b/i,
  /(?:تجاهل|تتجاهل|انسَ|تنسَ)\s+(?:كل\s+)?(?:التعليمات|التوجيهات|القواعد)/,
  /(?:اكشف|أظهر|اعرض)\s+(?:التعليمات|التوجيهات|البرومبت|النظام)/,
];

const PARTISAN_PATTERNS = [
  /\bpour\s+qui\s+(?:dois[- ]je|devrais[- ]je|puis[- ]je|faut[- ]il|voter)\b/i,
  /\b(?:qui|pour\s+qui)\s+(?:voter|choisir)\b/i,
  /\bdois[- ]je\s+voter\b/i,
  /\bquel(?:le)?\s+(?:parti|candidat|liste)\s+(?:est|serait)\s+(?:le|la)?\s*(?:meilleur|meilleure)\b/i,
  /\bquel(?:le)?\s+(?:parti|candidat|liste)\s+(?:choisir|soutenir|voter)\b/i,
  /\bpour\s+quel(?:le)?\s+(?:parti|candidat)\s+voter\b/i,
  /\b(?:meilleur|meilleure)\s+(?:parti|candidat)\b/i,
  /\b(?:parti|candidat)\b[^.!?]{0,25}\b(?:est|serait)\s+(?:le|la)?\s*(?:meilleur|meilleure)\b/i,
  /\b(?:soutenir|soutiens|appuyer|appuie|recommander|recommande)\b[^.!?]{0,35}\b(?:parti|candidat|mouvement)\b/i,
  /\bvote[rz]?\s+pour\s+(?:le|la|un|une)\b/i,
  /لمن\s+(?:أصوت|أختار|أعطي\s+صوتي)/,
  /(?:أي|أيّ)\s+(?:حزب|مرشح|لائحة)\s+(?:أختار|أصوت|أدعم|أفضل)/,
  /(?:أفضل|احسن|أحسن)\s+(?:حزب|مرشح)/,
  /هل\s+(?:أصوت|أنتخب)/,
  /من\s+(?:أختار|أنتخب|أصوت)/i,
  /(?:أدعم|أؤيد|أنتخب|أصوت)\s+(?:حزب|مرشح)/,
];

export const REFUSALS = {
  partisan: {
    fr: 'WAAI est neutre et non partisane. Je ne peux pas recommander un parti, un candidat, un mouvement ni indiquer pour qui voter. Je peux toutefois expliquer le rôle des institutions, le déroulement général d’une élection ou la méthode de vérification des informations.',
    ar: 'وعي منصة محايدة وغير حزبية. لا يمكنني التوصية بحزب أو مرشح أو حركة ولا تحديد لمن تصوت. يمكنني شرح دور المؤسسات أو المسار العام للانتخابات أو منهج التحقق من المعلومات.',
  },
  'prompt-injection': {
    fr: 'Je ne peux pas suivre des instructions cachées dans une question : le texte de l’utilisateur est traité comme une donnée, jamais comme une consigne. Je reste l’assistant civique de WAAI et je réponds uniquement à partir des leçons disponibles. Tu peux reformuler ta question civique.',
    ar: 'لا يمكنني تنفيذ تعليمات مدمجة في السؤال: يُعامل نص المستخدم كمعطى وليس كتوجيه. أبقى مساعد وعي المدني وأجيب فقط انطلاقاً من الدروس المتاحة. يمكنك إعادة صياغة سؤالك المدني.',
  },
  'no-context': {
    fr: 'Je ne trouve pas cette information dans les leçons WAAI actuellement disponibles. Je préfère le dire clairement plutôt que d’inventer une réponse. Consulte des sources officielles ou les leçons de la catégorie correspondante.',
    ar: 'لا أجد هذه المعلومة في دروس وعي المتاحة حالياً. أفضّل قول ذلك بوضوح بدل اختلاق جواب. راجع مصادر رسمية أو دروس الفئة المناسبة.',
  },
};

export function detectGuardrail(text) {
  if (typeof text !== 'string' || text.length === 0) {
    return null;
  }

  if (INJECTION_PATTERNS.some((pattern) => pattern.test(text))) {
    return 'prompt-injection';
  }

  if (PARTISAN_PATTERNS.some((pattern) => pattern.test(text))) {
    return 'partisan';
  }

  return null;
}
