import Lesson from '../models/Lesson.js';
import QuizAttempt from '../models/QuizAttempt.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicUser } from '../utils/sanitize.js';
import { achievementCatalog } from '../utils/achievements.js';
import { syncAchievements } from '../services/progressService.js';

const CATEGORY_ORDER = [
  'institutions',
  'rights',
  'social',
  'economy',
  'media-literacy',
];

function lessonSummary(lesson) {
  return {
    id: lesson._id.toString(),
    slug: lesson.slug,
    category: lesson.category,
    level: lesson.level,
    title: lesson.title,
    summary: lesson.summary,
    updatedAt: lesson.updatedAt,
    needsReview: Boolean(lesson.needsReview),
    sourcesCount: Array.isArray(lesson.sources) ? lesson.sources.length : 0,
  };
}

function attemptSummary(attempt) {
  const quiz = attempt.quiz;
  return {
    id: attempt._id.toString(),
    score: attempt.score,
    createdAt: attempt.createdAt,
    quiz: quiz && typeof quiz === 'object' && quiz.title
      ? {
          id: quiz._id.toString(),
          slug: quiz.slug,
          title: quiz.title,
          topic: quiz.topic,
          language: quiz.language,
          level: quiz.level,
        }
      : null,
  };
}

async function loadPublishedLessons() {
  return Lesson.find({ status: 'published' })
    .select('slug category level title summary sources needsReview updatedAt createdAt')
    .sort({ createdAt: 1, _id: 1 })
    .lean();
}

function buildCategories(lessons) {
  const map = new Map();

  for (const lesson of lessons) {
    if (!map.has(lesson.category)) map.set(lesson.category, []);
    map.get(lesson.category).push(lesson);
  }

  return [...map.entries()]
    .sort(
      (a, b) =>
        CATEGORY_ORDER.indexOf(a[0]) - CATEGORY_ORDER.indexOf(b[0]),
    )
    .map(([category, items]) => ({ category, items }));
}

export const getOverview = asyncHandler(async (req, res) => {
  const user = req.user;

  const [lessons, attempts, quizCount] = await Promise.all([
    loadPublishedLessons(),
    QuizAttempt.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('quiz', 'title slug topic language level')
      .lean(),
    QuizAttempt.countDocuments({ user: user._id }),
  ]);

  const added = await syncAchievements(user);

  const completedSet = new Set(
    (user.completedLessons || []).map((id) => id.toString()),
  );
  const favoriteSet = new Set(
    (user.favorites || []).map((id) => id.toString()),
  );
  const lessonById = new Map(
    lessons.map((lesson) => [lesson._id.toString(), lesson]),
  );

  const completedLessons = (user.completedLessons || [])
    .map((id) => lessonById.get(id.toString()))
    .filter(Boolean)
    .map(lessonSummary);

  const recommended = lessons
    .filter((lesson) => !completedSet.has(lesson._id.toString()))
    .slice(0, 3)
    .map(lessonSummary);

  const continueLesson =
    recommended[0] ||
    (lessons[0] ? lessonSummary(lessons[0]) : null);

  const recentLessons = [...(user.viewedLessons || [])]
    .reverse()
    .map((id) => lessonById.get(id.toString()))
    .filter(Boolean)
    .slice(0, 4)
    .map(lessonSummary);

  const bestAttempt = attempts.reduce(
    (best, attempt) =>
      !best || attempt.score.percentage > best.score.percentage
        ? attempt
        : best,
    null,
  );

  res.json({
    success: true,
    data: {
      user: publicUser(user),
      stats: {
        lessonsTotal: lessons.length,
        lessonsCompleted: completedSet.size,
        favorites: favoriteSet.size,
        quizzesCompleted: quizCount,
        bestQuizPercentage: bestAttempt?.score?.percentage || 0,
        achievements: (user.achievements || []).length,
      },
      favoriteLessonIds: [...favoriteSet],
      completedLessonIds: [...completedSet],
      continueLesson,
      recommended,
      completedLessons,
      recentLessons,
      recentAttempts: attempts.slice(0, 4).map(attemptSummary),
      achievements: achievementCatalog(user.achievements),
      newAchievements: added,
    },
  });
});

export const getJourney = asyncHandler(async (req, res) => {
  const user = req.user;
  const lessons = await loadPublishedLessons();
  const completedSet = new Set(
    (user.completedLessons || []).map((id) => id.toString()),
  );
  const favoriteSet = new Set(
    (user.favorites || []).map((id) => id.toString()),
  );

  const pathways = buildCategories(lessons).map(({ category, items }) => {
    const completed = items.filter((lesson) =>
      completedSet.has(lesson._id.toString()),
    ).length;
    const next = items.find(
      (lesson) => !completedSet.has(lesson._id.toString()),
    );

    return {
      category,
      total: items.length,
      completed,
      percentage: items.length
        ? Math.round((completed / items.length) * 100)
        : 0,
      nextLesson: next ? lessonSummary(next) : null,
      lessons: items.map((lesson) => ({
        ...lessonSummary(lesson),
        completed: completedSet.has(lesson._id.toString()),
      })),
    };
  });

  const currentPathway =
    pathways.find(
      (pathway) => pathway.completed > 0 && pathway.percentage < 100,
    ) ||
    pathways.find((pathway) => pathway.percentage < 100) ||
    pathways[0] ||
    null;

  const total = lessons.length;
  const completed = completedSet.size;

  res.json({
    success: true,
    data: {
      totalLessons: total,
      completedLessons: completed,
      overallPercentage: total ? Math.round((completed / total) * 100) : 0,
      currentPathway,
      favoriteLessonIds: [...favoriteSet],
      pathways,
    },
  });
});

export const getMyLessons = asyncHandler(async (req, res) => {
  const user = req.user;
  const lessons = await loadPublishedLessons();
  const completedSet = new Set(
    (user.completedLessons || []).map((id) => id.toString()),
  );
  const favoriteSet = new Set(
    (user.favorites || []).map((id) => id.toString()),
  );
  const lessonById = new Map(
    lessons.map((lesson) => [lesson._id.toString(), lesson]),
  );

  const completed = (user.completedLessons || [])
    .map((id) => lessonById.get(id.toString()))
    .filter(Boolean)
    .map(lessonSummary);

  const recentlyViewed = [...(user.viewedLessons || [])]
    .reverse()
    .map((id) => lessonById.get(id.toString()))
    .filter(Boolean)
    .map(lessonSummary);

  const recommended = lessons
    .filter((lesson) => !completedSet.has(lesson._id.toString()))
    .slice(0, 4)
    .map(lessonSummary);

  res.json({
    success: true,
    data: {
      favoriteLessonIds: [...favoriteSet],
      completedLessonIds: [...completedSet],
      continueLesson: recommended[0] || null,
      completed,
      recentlyViewed,
      recommended,
    },
  });
});

export const listFavorites = asyncHandler(async (req, res) => {
  const user = req.user;
  const favorites = (user.favorites || []).map((id) => id.toString());

  const lessons = await Lesson.find({
    _id: { $in: favorites },
    status: 'published',
  })
    .select('slug category level title summary sources needsReview updatedAt')
    .lean();

  const byId = new Map(lessons.map((lesson) => [lesson._id.toString(), lesson]));

  const ordered = favorites
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map(lessonSummary);

  res.json({
    success: true,
    data: {
      lessons: ordered,
      completedLessonIds: (user.completedLessons || []).map((id) =>
        id.toString(),
      ),
    },
  });
});

export const addFavorite = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findOne({
    _id: req.params.lessonId,
    status: 'published',
  }).lean();

  if (!lesson) {
    throw ApiError.notFound('Leçon introuvable.');
  }

  await User.updateOne(
    { _id: req.user._id },
    { $addToSet: { favorites: lesson._id } },
  );

  const fresh = await User.findById(req.user._id).select('favorites').lean();

  res.json({
    success: true,
    data: {
      lessonId: lesson._id.toString(),
      favorite: true,
      favoritesCount: fresh?.favorites?.length || 0,
    },
  });
});

export const removeFavorite = asyncHandler(async (req, res) => {
  await User.updateOne(
    { _id: req.user._id },
    { $pull: { favorites: req.params.lessonId } },
  );

  res.json({
    success: true,
    data: {
      lessonId: req.params.lessonId,
      favorite: false,
    },
  });
});

export const completeLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findOne({
    _id: req.params.lessonId,
    status: 'published',
  }).lean();

  if (!lesson) {
    throw ApiError.notFound('Leçon introuvable.');
  }

  await User.updateOne(
    { _id: req.user._id },
    { $addToSet: { completedLessons: lesson._id } },
  );

  const fresh = await User.findById(req.user._id);
  const added = await syncAchievements(fresh);

  res.json({
    success: true,
    data: {
      lessonId: lesson._id.toString(),
      completed: true,
      lessonsCompleted: fresh.completedLessons.length,
      newAchievements: added,
      achievements: achievementCatalog(fresh.achievements),
    },
  });
});

export const viewLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findOne({
    _id: req.params.lessonId,
    status: 'published',
  }).lean();

  if (!lesson) {
    throw ApiError.notFound('Leçon introuvable.');
  }

  await User.updateOne(
    { _id: req.user._id },
    { $pull: { viewedLessons: lesson._id } },
  );
  await User.updateOne(
    { _id: req.user._id },
    { $push: { viewedLessons: { $each: [lesson._id], $slice: -20 } } },
  );

  res.json({
    success: true,
    data: { lessonId: lesson._id.toString(), viewed: true },
  });
});

export const getMyQuizzes = asyncHandler(async (req, res) => {
  const user = req.user;

  const attempts = await QuizAttempt.find({ user: user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('quiz', 'title slug topic language level')
    .lean();

  const total = attempts.length;
  const best = attempts.reduce(
    (value, attempt) => Math.max(value, attempt.score.percentage),
    0,
  );
  const average = total
    ? Math.round(
        attempts.reduce((sum, attempt) => sum + attempt.score.percentage, 0) /
          total,
      )
    : 0;

  res.json({
    success: true,
    data: {
      attempts: attempts.map(attemptSummary),
      stats: { total, best, average },
    },
  });
});

export const getMyAchievements = asyncHandler(async (req, res) => {
  const user = req.user;
  await syncAchievements(user);

  res.json({
    success: true,
    data: {
      achievements: achievementCatalog(user.achievements),
      earnedCount: (user.achievements || []).length,
      totalCount: achievementCatalog([]).length,
    },
  });
});
