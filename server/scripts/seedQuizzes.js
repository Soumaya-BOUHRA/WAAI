import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import Quiz from '../src/models/Quiz.js';

export const quizSeeds = [
  {
    slug: 'biais-cognitifs-fr',
    topic: 'bias',
    language: 'fr',
    level: 'beginner',
    title: 'Biais cognitifs — quiz de départ',
    description: 'Petit quiz pour reconnaître les biais cognitifs les plus courants.',
    questions: [
      {
        prompt: 'Qu’est-ce que le biais de confirmation ?',
        options: [
          'La tendance à chercher et retenir les informations qui confirment notre opinion.',
          'La tendance à toujours préférer l’avis de la majorité.',
          'L’habitude de vérifier ses sources avant de partager.',
        ],
        correctIndex: 0,
        explanation:
          'Le biais de confirmation pousse à privilégier ce qui conforte nos croyances et à ignorer ce qui les contredit.',
      },
      {
        prompt:
          'Une personne célèbre affirme quelque chose. Quel biais peut nous pousser à la croire sans vérifier ?',
        options: [
          'Le biais de confirmation.',
          'Le biais d’autorité.',
          'Le biais de récence.',
        ],
        correctIndex: 1,
        explanation:
          'Le biais d’autorité consiste à accorder du crédit à une idée parce que la personne qui la porte est célèbre ou perçue comme experte.',
      },
      {
        prompt: 'Comment réduire l’effet du biais de confirmation ?',
        options: [
          'Se fier uniquement à son intuition.',
          'Ne lire que les médias qui partagent notre point de vue.',
          'Chercher activement des informations qui contredisent notre opinion.',
        ],
        correctIndex: 2,
        explanation:
          'Chercher volontairement des éléments contraires aide à tester ses convictions au lieu de les renforcer.',
      },
    ],
  },
  {
    slug: 'sophismes-fr',
    topic: 'fallacies',
    language: 'fr',
    level: 'intermediate',
    title: 'Sophismes — quiz de départ',
    description: 'Repérer quelques sophismes fréquents dans un débat.',
    questions: [
      {
        prompt: 'Qu’est-ce qu’un homme de paille ?',
        options: [
          'Attaquer la personne plutôt que son argument.',
          'Déformer la position de l’autre pour la réfuter plus facilement.',
          'Présenter deux options comme les seules possibles.',
        ],
        correctIndex: 1,
        explanation:
          'L’homme de paille remplace la position réelle de l’autre par une version caricaturale, plus facile à réfuter.',
      },
      {
        prompt: '« Soit tu es avec nous, soit tu es contre nous » illustre :',
        options: ['Un faux dilemme.', 'Un appel à l’autorité.', 'Une généralisation hâtive.'],
        correctIndex: 0,
        explanation:
          'Le faux dilemme présente deux options comme les seules possibles alors que d’autres existent.',
      },
      {
        prompt: 'Attaquer une personne au lieu de son argument s’appelle :',
        options: [
          'Un homme de paille.',
          'Une pente glissante.',
          'Un argument ad hominem.',
        ],
        correctIndex: 2,
        explanation:
          'L’argument ad hominem vise la personne plutôt que le contenu de son raisonnement.',
      },
    ],
  },
  {
    slug: 'verification-des-sources-fr',
    topic: 'source-verification',
    language: 'fr',
    level: 'beginner',
    title: 'Vérifier une information — quiz de départ',
    description: 'S’entraîner à vérifier une information étape par étape.',
    questions: [
      {
        prompt: 'Quelle est la première étape pour vérifier une affirmation ?',
        options: [
          'La partager pour demander l’avis des autres.',
          'La reformuler de façon neutre et identifier sa source d’origine.',
          'Chercher une capture d’écran qui la confirme.',
        ],
        correctIndex: 1,
        explanation:
          'Reformuler sans caricature et retrouver la source d’origine évite de partir d’une version déjà déformée.',
      },
      {
        prompt: 'Une source primaire, c’est :',
        options: [
          'Un article qui résume d’autres articles.',
          'Un commentaire sur les réseaux sociaux.',
          'Le document ou la déclaration d’origine.',
        ],
        correctIndex: 2,
        explanation:
          'La source primaire est le document, la donnée ou la déclaration d’origine, avant les reprises et résumés.',
      },
      {
        prompt: 'Que faire si on ne trouve pas de source fiable ?',
        options: [
          'Conclure qu’elle est fausse.',
          'Le dire clairement et considérer l’information comme non confirmée.',
          'Inventer une source probable.',
        ],
        correctIndex: 1,
        explanation:
          'Ne pas pouvoir confirmer n’équivaut pas à prouver que c’est faux : l’honnêteté consiste à le dire clairement.',
      },
    ],
  },
  {
    slug: 'biais-cognitifs-ar',
    topic: 'bias',
    language: 'ar',
    level: 'beginner',
    title: 'التحيزات المعرفية — اختبار أولي',
    description: 'اختبار قصير للتعرف على أشهر التحيزات المعرفية.',
    questions: [
      {
        prompt: 'ما هو تحيز التأكيد؟',
        options: [
          'الميل إلى البحث عن المعلومات التي تؤكد رأينا وتجاهل ما يخالفه.',
          'الميل إلى تفضيل رأي الأغلبية دائماً.',
          'عادة التحقق من المصادر قبل المشاركة.',
        ],
        correctIndex: 0,
        explanation:
          'تحيز التأكيد يدفع إلى تفضيل ما يوافق قناعاتنا وتجاهل ما يعارضها.',
      },
      {
        prompt: 'شخص مشهور يؤكد أمراً. أي تحيز قد يدفعنا لتصديقه دون تحقق؟',
        options: ['تحيز التأكيد.', 'تحيز السلطة.', 'أثر الحداثة.'],
        correctIndex: 1,
        explanation:
          'تحيز السلطة هو منح فكرة مصداقية لأن صاحبها مشهور أو يُنظر إليه كخبير.',
      },
      {
        prompt: 'كيف نقلل من أثر تحيز التأكيد؟',
        options: [
          'الاعتماد على الحدس وحده.',
          'قراءة الوسائل التي تشاركنا الرأي فقط.',
          'البحث الفعّال عن معلومات ومصادر تخالف رأينا.',
        ],
        correctIndex: 2,
        explanation:
          'البحث عن عناصر مخالفة يساعد على اختبار القناعات بدل تقويتها فقط.',
      },
    ],
  },
  {
    slug: 'sophismes-ar',
    topic: 'fallacies',
    language: 'ar',
    level: 'intermediate',
    title: 'المغالطات — اختبار أولي',
    description: 'التعرف على بعض المغالطات الشائعة في النقاش.',
    questions: [
      {
        prompt: 'ما هو «رجل القش»؟',
        options: [
          'مهاجمة الشخص بدل الحجة.',
          'تحريف موقف الآخر لتسهيل دحضه.',
          'تقديم خيارين كأنهما الوحيدان.',
        ],
        correctIndex: 1,
        explanation:
          'مغالطة رجل القش تستبدل موقف الآخر الحقيقي بنسخة مبالغ فيها يسهل دحضها.',
      },
      {
        prompt: '«إما أن تكون معنا أو ضدنا» مثال على:',
        options: ['المعضلة الزائفة.', 'الاحتكام إلى السلطة.', 'التعميم المتسرع.'],
        correctIndex: 0,
        explanation:
          'المعضلة الزائفة تقدم خيارين كأنهما الوحيدان مع وجود خيارات أخرى.',
      },
      {
        prompt: 'مهاجمة الشخص بدل حجته تسمى:',
        options: ['رجل القش.', 'المنحدر الزلق.', 'حجة الشخصنة (ad hominem).'],
        correctIndex: 2,
        explanation:
          'حجة الشخصنة تستهدف الشخص بدل مضمون استدلاله.',
      },
    ],
  },
  {
    slug: 'verification-des-sources-ar',
    topic: 'source-verification',
    language: 'ar',
    level: 'beginner',
    title: 'التحقق من المعلومة — اختبار أولي',
    description: 'التدرب على التحقق من المعلومة خطوة بخطوة.',
    questions: [
      {
        prompt: 'ما الخطوة الأولى للتحقق من ادعاء؟',
        options: [
          'مشاركته لطلب رأي الآخرين.',
          'إعادة صياغته بشكل محايد وتحديد مصدره الأصلي.',
          'البحث عن صورة شاشة تؤكده.',
        ],
        correctIndex: 1,
        explanation:
          'إعادة الصياغة بشكل محايد والعثور على المصدر الأصلي يجنبانا الانطلاق من نسخة محرفة.',
      },
      {
        prompt: 'المصدر الأولي هو:',
        options: [
          'مقال يلخص مقالات أخرى.',
          'تعليق على شبكات التواصل.',
          'الوثيقة أو التصريح الأصلي.',
        ],
        correctIndex: 2,
        explanation:
          'المصدر الأولي هو الوثيقة أو المعطى أو التصريح الأصلي قبل إعادة نشره أو تلخيصه.',
      },
      {
        prompt: 'ماذا نفعل إذا لم نجد مصدراً موثوقاً؟',
        options: [
          'الاستنتاج بأنها خاطئة.',
          'قول ذلك بوضوح واعتبار المعلومة غير مؤكدة.',
          'اختلاق مصدر محتمل.',
        ],
        correctIndex: 1,
        explanation:
          'عدم القدرة على التأكيد لا يعني إثبات الخطأ: الأمانة تقتضي قول ذلك بوضوح.',
      },
    ],
  },
];

export async function seedQuizzes({ log = console.log } = {}) {
  let inserted = 0;
  let existing = 0;

  for (const seed of quizSeeds) {
    const found = await Quiz.findOne({ slug: seed.slug }).lean();

    if (found) {
      existing += 1;
      continue;
    }

    await Quiz.create(seed);
    inserted += 1;
  }

  log(
    `[WAAI] Quiz : ${inserted} créé(s), ${existing} déjà présent(s), ${quizSeeds.length} au total.`,
  );

  return { inserted, existing, total: quizSeeds.length };
}

const isDirectRun =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const { connectDB, disconnectDB } = await import('../src/config/db.js');
  const mongoose = (await import('mongoose')).default;

  try {
    await connectDB();
    await seedQuizzes();
  } catch (error) {
    console.error('[WAAI] Échec du seed des quiz :', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB().catch(() => {});
    await mongoose.connection.close().catch(() => {});
  }
}
