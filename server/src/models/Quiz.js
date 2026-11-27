import mongoose from 'mongoose';

export const QUIZ_LEVELS = ['beginner', 'intermediate', 'advanced'];
export const QUIZ_TOPICS = ['bias', 'fallacies', 'source-verification'];

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true, trim: true, maxlength: 1000 },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length >= 2 && value.length <= 6,
        message: 'Une question doit proposer entre 2 et 6 options.',
      },
    },
    correctIndex: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'L’index de la bonne réponse doit être un entier.',
      },
    },
    explanation: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { _id: false },
);

const quizSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    topic: {
      type: String,
      enum: QUIZ_TOPICS,
      required: true,
    },
    language: { type: String, enum: ['ar', 'fr'], required: true },
    level: { type: String, enum: QUIZ_LEVELS, default: 'beginner' },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length >= 1 && value.length <= 20,
        message: 'Un quiz doit contenir entre 1 et 20 questions.',
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

quizSchema.pre('validate', function checkCorrectIndex(next) {
  for (const [index, question] of (this.questions || []).entries()) {
    const optionCount = Array.isArray(question.options) ? question.options.length : 0;
    if (question.correctIndex >= optionCount) {
      return next(
        new Error(
          `La bonne réponse de la question ${index + 1} dépasse le nombre d’options disponibles.`,
        ),
      );
    }
  }

  return next();
});

quizSchema.index({ language: 1, topic: 1, level: 1, createdAt: 1 });

const Quiz = mongoose.models.Quiz || mongoose.model('Quiz', quizSchema);

export default Quiz;
