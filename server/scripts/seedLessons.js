import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import Lesson from '../src/models/Lesson.js';

const reviewNoticeFr =
  'Ce contenu est un squelette pédagogique de départ. Il ne cite volontairement aucun article de loi, aucune citation, aucun chiffre et aucun lien tant que des sources officielles ne sont pas ajoutées. Il doit être vérifié et complété avant d’être considéré comme une référence.';
const reviewNoticeAr =
  'هذا المحتوى هيكل تعليمي أولي. لا يتضمن عمداً أي رقم مادة قانونية أو اقتباس أو رقم إحصائي أو رابط ما لم تُضف مصادر رسمية. يجب التحقق منه وإكماله قبل اعتباره مرجعاً.';

export const lessonSkeletons = [
  {
    slug: 'institutions-publiques-reperes',
    category: 'institutions',
    level: 'beginner',
    title: {
      fr: 'Les institutions publiques au Maroc — repères',
      ar: 'المؤسسات العمومية بالمغرب — معالم',
    },
    summary: {
      fr: 'Repères généraux sur le rôle des institutions publiques et sur l’équilibre des pouvoirs. Squelette à vérifier et à compléter avec des sources officielles.',
      ar: 'معالم عامة حول دور المؤسسات العمومية والتوازن بين السلط. هيكل أولي ينبغي التحقق منه وإكماله بمصادر رسمية.',
    },
    body: {
      fr: `${reviewNoticeFr}

Objectifs d’apprentissage :
- distinguer les grandes institutions publiques et leurs rôles généraux ;
- comprendre l’idée de séparation et d’équilibre des pouvoirs ;
- savoir où chercher une information officielle.

Plan à compléter :
1. Chef de l’État et gouvernement : rôle général.
2. Parlement : fonctions de représentation et de législation.
3. Justice : principes généraux d’indépendance et d’accès.
4. Organisation territoriale et services publics.
5. Voies de recours, pétitions et accès à l’information.

À faire avant publication : ajouter des références officielles dans le champ « sources », vérifier chaque affirmation et retirer la mention needsReview.`,
      ar: `${reviewNoticeAr}

أهداف التعلم:
- التمييز بين المؤسسات العمومية الكبرى وأدوارها العامة؛
- فهم فكرة الفصل بين السلط والتوازن بينها؛
- معرفة أين يمكن البحث عن معلومة رسمية.

خطة ينبغي إكمالها:
1. رئيس الدولة والحكومة: الدور العام.
2. البرلمان: وظائف التمثيل والتشريع.
3. العدالة: المبادئ العامة للاستقلال والولوج.
4. التنظيم الترابي والخدمات العمومية.
5. سبل الطعن والملتمسات والولوج إلى المعلومة.

قبل النشر: أضف مراجع رسمية في حقل «المصادر»، وتحقق من كل تأكيد، ثم أزل إشارة needsReview.`,
    },
    sources: [],
    needsReview: true,
    status: 'published',
  },
  {
    slug: 'droits-et-libertes-reperes',
    category: 'rights',
    level: 'beginner',
    title: {
      fr: 'Droits et libertés — repères',
      ar: 'الحقوق والحريات — معالم',
    },
    summary: {
      fr: 'Introduction générale aux droits et libertés, à l’égalité devant la loi et à l’accès à la justice. Contenu de départ sans citation juridique.',
      ar: 'مدخل عام إلى الحقوق والحريات والمساواة أمام القانون والولوج إلى العدالة. محتوى أولي دون اقتباس قانوني.',
    },
    body: {
      fr: `${reviewNoticeFr}

Objectifs d’apprentissage :
- comprendre la différence entre droit, liberté et devoir ;
- identifier les principes généraux d’égalité et de non-discrimination ;
- connaître les grandes voies de recours et d’accès à l’information.

Plan à compléter :
1. Notion de droits fondamentaux : approche générale.
2. Égalité devant la loi et protection contre les discriminations.
3. Libertés d’expression, d’association et de réunion : cadre général à documenter.
4. Accès à la justice et aide juridique : institutions compétentes à préciser.
5. Droits et responsabilités du citoyen.

À faire avant publication : vérifier chaque point avec des textes officiels et ajouter les références dans « sources ».`,
      ar: `${reviewNoticeAr}

أهداف التعلم:
- فهم الفرق بين الحق والحرية والواجب؛
- التعرف على المبادئ العامة للمساواة وعدم التمييز؛
- معرفة السبل الكبرى للطعن والولوج إلى المعلومة.

خطة ينبغي إكمالها:
1. مفهوم الحقوق الأساسية: مقاربة عامة.
2. المساواة أمام القانون والحماية من التمييز.
3. حريات التعبير والتجمع والتجمع السلمي: إطار عام يحتاج إلى توثيق.
4. الولوج إلى العدالة والمساعدة القانونية: المؤسسات المختصة تحتاج إلى تحديد.
5. حقوق المواطن وواجباته.

قبل النشر: تحقق من كل نقطة بالاستناد إلى نصوص رسمية، وأضف المراجع في حقل «المصادر».`,
    },
    sources: [],
    needsReview: true,
    status: 'published',
  },
  {
    slug: 'economie-notions-de-base',
    category: 'economy',
    level: 'beginner',
    title: {
      fr: 'Comprendre l’économie — notions de base',
      ar: 'فهم الاقتصاد — مفاهيم أساسية',
    },
    summary: {
      fr: 'Notions générales pour lire l’actualité économique : acteurs, marché, finances publiques et indicateurs. Aucun chiffre n’est fourni sans source.',
      ar: 'مفاهيم عامة لقراءة الأخبار الاقتصادية: الفاعلون والسوق والمالية العمومية والمؤشرات. لا تُقدَّم أي أرقام دون مصدر.',
    },
    body: {
      fr: `${reviewNoticeFr}

Objectifs d’apprentissage :
- identifier les principaux acteurs économiques ;
- comprendre ce qu’est un marché et comment l’offre et la demande interagissent ;
- distinguer revenus, dépenses et dette publiques ;
- lire un indicateur économique avec prudence.

Plan à compléter :
1. Ménages, entreprises, secteur public et secteur extérieur.
2. Marché, concurrence et prix : notions générales.
3. Budget de l’État et politiques publiques.
4. Emploi, inflation et croissance : définitions générales.
5. Limites des indicateurs et importance du contexte.

À faire avant publication : ajouter des sources officielles pour chaque donnée chiffrée éventuelle.`,
      ar: `${reviewNoticeAr}

أهداف التعلم:
- تحديد الفاعلين الاقتصاديين الرئيسيين؛
- فهم معنى السوق وكيفية تفاعل العرض والطلب؛
- التمييز بين الإيرادات والنفقات والدين العمومي؛
- قراءة المؤشر الاقتصادي بحذر.

خطة ينبغي إكمالها:
1. الأسر والمقاولات والقطاع العام والقطاع الخارجي.
2. السوق والمنافسة والأسعار: مفاهيم عامة.
3. ميزانية الدولة والسياسات العمومية.
4. الشغل والتضخم والنمو: تعريفات عامة.
5. حدود المؤشرات وأهمية السياق.

قبل النشر: أضف مصادر رسمية لكل معطى رقمي محتمل.`,
    },
    sources: [],
    needsReview: true,
    status: 'published',
  },
  {
    slug: 'enjeux-sociaux-reperes',
    category: 'social',
    level: 'beginner',
    title: {
      fr: 'Enjeux sociaux — repères',
      ar: 'القضايا الاجتماعية — معالم',
    },
    summary: {
      fr: 'Repères pour aborder les enjeux sociaux : éducation, santé, emploi, protection sociale et inégalités. Contenu général à approfondir avec des sources.',
      ar: 'معالم لمقاربة القضايا الاجتماعية: التعليم والصحة والشغل والحماية الاجتماعية والتفاوتات. محتوى عام يحتاج إلى تعميق بمصادر.',
    },
    body: {
      fr: `${reviewNoticeFr}

Objectifs d’apprentissage :
- situer les grands domaines des politiques sociales ;
- distinguer constat, explication et opinion ;
- repérer les questions à poser avant d’accepter un chiffre.

Plan à compléter :
1. Éducation et formation : enjeux généraux.
2. Santé et accès aux soins : notions de base.
3. Emploi et protection sociale.
4. Inégalités et cohésion sociale.
5. Méthode : comparer les sources et vérifier la date des données.

À faire avant publication : compléter avec des rapports officiels et des sources académiques fiables.`,
      ar: `${reviewNoticeAr}

أهداف التعلم:
- تحديد المجالات الكبرى للسياسات الاجتماعية؛
- التمييز بين المعطى والتفسير والرأي؛
- تحديد الأسئلة الواجب طرحها قبل قبول أي رقم.

خطة ينبغي إكمالها:
1. التعليم والتكوين: القضايا العامة.
2. الصحة والولوج إلى العلاج: مفاهيم أساسية.
3. الشغل والحماية الاجتماعية.
4. التفاوتات والتماسك الاجتماعي.
5. المنهج: مقارنة المصادر والتحقق من تاريخ المعطيات.

قبل النشر: أكمل بتقارير رسمية ومصادر أكاديمية موثوقة.`,
    },
    sources: [],
    needsReview: true,
    status: 'published',
  },
  {
    slug: 'education-aux-medias-reperes',
    category: 'media-literacy',
    level: 'beginner',
    title: {
      fr: 'Éducation aux médias et à l’information',
      ar: 'التربية على الإعلام والمعلومة',
    },
    summary: {
      fr: 'Comprendre l’écosystème de l’information, repérer la désinformation et adopter une méthode de vérification prudente.',
      ar: 'فهم منظومة المعلومة، ورصد التضليل، واعتماد منهج حذر للتحقق.',
    },
    body: {
      fr: `${reviewNoticeFr}

Objectifs d’apprentissage :
- distinguer information, opinion, publicité et divertissement ;
- reconnaître les signaux d’alerte fréquents d’un contenu trompeur ;
- appliquer une méthode simple de vérification.

Plan à compléter :
1. Qui produit l’information et dans quel but ?
2. Différence entre source primaire et source secondaire.
3. Signaux d’alerte : titre trompeur, absence de date, source anonyme, appel émotionnel.
4. Étapes de vérification : identifier l’affirmation, chercher la source d’origine, recouper, replacer dans le contexte.
5. Limites : une vérification ne donne pas toujours une réponse définitive.

Outil associé : le laboratoire de vérification de WAAI aide à analyser la vérifiabilité d’un texte, sans rendre de verdict absolu.`,
      ar: `${reviewNoticeAr}

أهداف التعلم:
- التمييز بين الخبر والرأي والإشهار والترفيه؛
- التعرف على إشارات الإنذار الشائعة في المحتوى المضلل؛
- تطبيق منهج بسيط للتحقق.

خطة ينبغي إكمالها:
1. من ينتج المعلومة ولماذا؟
2. الفرق بين المصدر الأولي والمصدر الثانوي.
3. إشارات الإنذار: عنوان مضلل، غياب التاريخ، مصدر مجهول، استدعاء عاطفي.
4. خطوات التحقق: تحديد الادعاء، البحث عن المصدر الأصلي، التثبت المتقاطع، إعادة السياق.
5. الحدود: التحقق لا يمنح دائماً جواباً نهائياً.

أداة مرتبطة: مختبر التحقق في وعي يساعد على تحليل قابلية النص للتحقق دون إصدار حكم مطلق.`,
    },
    sources: [],
    needsReview: true,
    status: 'published',
  },
  {
    slug: 'esprit-critique-biais-sophismes',
    category: 'media-literacy',
    level: 'intermediate',
    title: {
      fr: 'Esprit critique : biais et sophismes',
      ar: 'التفكير النقدي: التحيزات والمغالطات',
    },
    summary: {
      fr: 'Reconnaître les biais cognitifs et les raisonnements fallacieux les plus courants pour mieux débattre.',
      ar: 'التعرف على التحيزات المعرفية وأشهر المغالطات في الاستدلال من أجل نقاش أفضل.',
    },
    body: {
      fr: `${reviewNoticeFr}

Objectifs d’apprentissage :
- repérer un biais de confirmation ou d’autorité ;
- distinguer un argument d’une attaque personnelle ;
- formuler une objection sans présumer l’intention de l’autre.

Notions à compléter :
1. Biais de confirmation : chercher seulement ce qui confirme notre opinion.
2. Biais d’autorité : accepter une idée parce qu’une personne est célèbre.
3. Homme de paille : déformer la position de l’autre pour la réfuter.
4. Faux dilemme : présenter deux options alors qu’il en existe d’autres.
5. Pente glissante : annoncer une conséquence extrême sans preuve.

Exercice : prendre une affirmation polémique, écrire l’argument le plus solide de chaque camp, puis identifier les sophismes utilisés de part et d’autre.`,
      ar: `${reviewNoticeAr}

أهداف التعلم:
- رصد تحيز التأكيد أو تحيز السلطة؛
- التمييز بين الحجة والهجوم الشخصي؛
- صياغة اعتراض دون افتراض سوء نية الآخر.

مفاهيم ينبغي إكمالها:
1. تحيز التأكيد: البحث فقط عما يؤكد رأينا.
2. تحيز السلطة: قبول فكرة لأن صاحبها مشهور.
3. رجل القش: تحريف موقف الآخر من أجل دحضه.
4. المعضلة الزائفة: تقديم خيارين مع وجود خيارات أخرى.
5. المنحدر الزلق: إعلان نتيجة متطرفة دون دليل.

تمرين: خذ ادعاءً جدلياً، واكتب أقوى حجة لكل طرف، ثم حدد المغالطات المستعملة من الجانبين.`,
    },
    sources: [],
    needsReview: true,
    status: 'published',
  },
  {
    slug: 'verifier-une-information',
    category: 'media-literacy',
    level: 'beginner',
    title: {
      fr: 'Vérifier une information — méthode en étapes',
      ar: 'التحقق من معلومة — منهج بخطوات',
    },
    summary: {
      fr: 'Une méthode pratique pour analyser une affirmation : source d’origine, date, contexte, recoupement et limites.',
      ar: 'منهج عملي لتحليل ادعاء: المصدر الأصلي والتاريخ والسياق والتثبت المتقاطع والحدود.',
    },
    body: {
      fr: `${reviewNoticeFr}

Étapes proposées :
1. Reformuler l’affirmation de façon neutre.
2. Identifier qui l’a formulée en premier et où.
3. Chercher la source primaire (document, données, déclaration complète).
4. Vérifier la date et le contexte d’origine.
5. Recouper avec au moins deux sources indépendantes.
6. Distinguer ce qui est établi, ce qui est probable et ce qui reste incertain.
7. Documenter les sources consultées et signaler les limites.

Rappel : une vérification sérieuse peut conclure « impossible à confirmer pour l’instant ». Ce n’est pas un échec : c’est une information utile.

Ne pas faire : conclure à partir d’une capture d’écran isolée, d’un titre, ou d’un seul média.`,
      ar: `${reviewNoticeAr}

خطوات مقترحة:
1. إعادة صياغة الادعاء بشكل محايد.
2. تحديد من صاغه أولاً وأين.
3. البحث عن المصدر الأولي (وثيقة، معطيات، تصريح كامل).
4. التحقق من التاريخ وسياق النشر الأصلي.
5. التثبت المتقاطع مع مصدرين مستقلين على الأقل.
6. التمييز بين ما هو مؤكد وما هو محتمل وما يبقى غير مؤكد.
7. توثيق المصادر المستشارة والإشارة إلى الحدود.

تذكير: قد ينتهي التحقق الجدي إلى «غير قابل للتأكيد حالياً». هذا ليس فشلاً، بل معلومة مفيدة.

ما ينبغي تجنبه: الاستنتاج انطلاقاً من صورة شاشة معزولة أو عنوان أو وسيلة إعلام وحيدة.`,
    },
    sources: [],
    needsReview: true,
    status: 'published',
  },
];

export async function seedLessons({ log = console.log } = {}) {
  let inserted = 0;
  let existing = 0;

  for (const skeleton of lessonSkeletons) {
    const result = await Lesson.updateOne(
      { slug: skeleton.slug },
      { $setOnInsert: skeleton },
      { upsert: true },
    );

    if (result.upsertedCount > 0) {
      inserted += 1;
    } else {
      existing += 1;
    }
  }

  const total = lessonSkeletons.length;
  log(
    `[WAAI] Leçons : ${inserted} créée(s), ${existing} déjà présente(s), ${total} squelette(s) au total.`,
  );

  return { inserted, existing, total };
}

const isDirectRun =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const { connectDB, disconnectDB } = await import('../src/config/db.js');
  const mongoose = (await import('mongoose')).default;

  try {
    await connectDB();
    await seedLessons();
  } catch (error) {
    console.error('[WAAI] Échec du seed des leçons :', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB().catch(() => {});
    await mongoose.connection.close().catch(() => {});
  }
}
