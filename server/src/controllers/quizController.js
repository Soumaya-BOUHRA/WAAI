import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { syncAchievements } from '../services/progressService.js';

function quizSummary(quiz) {
  return {
    id: quiz._id.toString(),
    slug: quiz.slug,
    topic: quiz.topic,
    language: quiz.language,
    level: quiz.level,
    title: quiz.title,
    description: quiz.description,
    questionCount: quiz.questions.length,
  };
}

function quizDetail(quiz) {
  return {
    ...quizSummary(quiz),
    questions: quiz.questions.map((question, index) => ({
      questionIndex: index,
      prompt: question.prompt,
      options: question.options,
    })),
  };
}

export const listQuizzes = asyncHandler(async (req, res) => {
  const { topic, level, language, page, limit } = req.query;
  const filter = {};

  if (topic) filter.topic = topic;
  if (level) filter.level = level;
  if (language) filter.language = language;

  const [total, quizzes] = await Promise.all([
    Quiz.countDocuments(filter),
    Quiz.find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      quizzes: quizzes.map(quizSummary),
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

export const getQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).lean();

  if (!quiz) {
    throw ApiError.notFound('Quiz introuvable.');
  }

  res.json({ success: true, data: { quiz: quizDetail(quiz) } });
});

export const submitAttempt = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    throw ApiError.notFound('Quiz introuvable.');
  }

  const { answers } = req.body;

  if (answers.length !== quiz.questions.length) {
    throw ApiError.badRequest(
      `Ce quiz comporte ${quiz.questions.length} question(s) : fournis exactement autant de réponses.`,
    );
  }

  answers.forEach((selectedIndex, index) => {
    if (selectedIndex !== null && selectedIndex >= quiz.questions[index].options.length) {
      throw ApiError.badRequest(`Réponse invalide pour la question ${index + 1}.`);
    }
  });

  const results = quiz.questions.map((question, index) => {
    const selectedIndex = answers[index];
    return {
      questionIndex: index,
      prompt: question.prompt,
      options: question.options,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect: selectedIndex !== null && selectedIndex === question.correctIndex,
      explanation: question.explanation,
    };
  });

  const correct = results.filter((result) => result.isCorrect).length;
  const total = quiz.questions.length;
  const score = {
    correct,
    total,
    percentage: Math.round((correct / total) * 100),
  };

  const attempt = await QuizAttempt.create({
    user: req.user._id,
    quiz: quiz._id,
    answers: results.map((result) => ({
      questionIndex: result.questionIndex,
      selectedIndex: result.selectedIndex,
      isCorrect: result.isCorrect,
    })),
    score,
  });

  const newAchievements = await syncAchievements(req.user);

  res.status(201).json({
    success: true,
    data: {
      attempt: attempt.toObject(),
      quiz: quizSummary(quiz),
      score,
      results,
      newAchievements,
    },
  });
});
