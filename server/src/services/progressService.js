import Lesson from '../models/Lesson.js';
import QuizAttempt from '../models/QuizAttempt.js';
import {
  computeAchievementIds,
  mergeAchievements,
} from '../utils/achievements.js';

export async function syncAchievements(user) {
  const [lessons, quizCount, bestAttempt] = await Promise.all([
    Lesson.find({ status: 'published' }).select('_id category').lean(),
    QuizAttempt.countDocuments({ user: user._id }),
    QuizAttempt.findOne({ user: user._id })
      .sort({ 'score.percentage': -1 })
      .select('score')
      .lean(),
  ]);

  const completed = new Set(
    (user.completedLessons || []).map((id) => id.toString()),
  );

  const categories = new Map();
  for (const lesson of lessons) {
    if (!categories.has(lesson.category)) {
      categories.set(lesson.category, []);
    }
    categories.get(lesson.category).push(lesson);
  }

  const hasCompletePath = [...categories.values()].some(
    (list) =>
      list.length > 0 &&
      list.every((lesson) => completed.has(lesson._id.toString())),
  );

  const earned = computeAchievementIds({
    completedCount: completed.size,
    quizCount,
    bestQuizPercentage: bestAttempt?.score?.percentage || 0,
    hasCompletePath,
  });

  const { achievements, added } = mergeAchievements(
    user.achievements,
    earned,
  );

  if (added.length > 0) {
    user.achievements = achievements;
    await user.save();
  }

  return added;
}
