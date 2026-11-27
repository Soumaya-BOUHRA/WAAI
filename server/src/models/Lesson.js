import mongoose from 'mongoose';

export const LESSON_CATEGORIES = ['institutions', 'rights', 'social', 'economy', 'media-literacy'];
export const LESSON_LEVELS = ['beginner', 'intermediate', 'advanced'];
export const LESSON_STATUSES = ['draft', 'published'];

const localizedTextSchema = new mongoose.Schema(
  {
    ar: { type: String, trim: true, default: '' },
    fr: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

const sourceSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true, maxlength: 200 },
    publisher: { type: String, trim: true, maxlength: 200, default: '' },
    url: { type: String, trim: true, required: true, maxlength: 2048 },
  },
  { _id: false },
);

const lessonSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: LESSON_CATEGORIES,
      required: true,
    },
    level: {
      type: String,
      enum: LESSON_LEVELS,
      default: 'beginner',
    },
    title: {
      type: localizedTextSchema,
      required: true,
    },
    summary: {
      type: localizedTextSchema,
      required: true,
    },
    body: {
      type: localizedTextSchema,
      required: true,
    },
    sources: {
      type: [sourceSchema],
      default: [],
    },
    needsReview: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: LESSON_STATUSES,
      default: 'draft',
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

lessonSchema.index({ status: 1, category: 1, createdAt: 1 });
lessonSchema.index(
  {
    'title.fr': 'text',
    'title.ar': 'text',
    'summary.fr': 'text',
    'summary.ar': 'text',
    'body.fr': 'text',
    'body.ar': 'text',
  },
  {
    name: 'lessons_text',
    default_language: 'none',
    weights: {
      'title.fr': 5,
      'title.ar': 5,
      'summary.fr': 3,
      'summary.ar': 3,
      'body.fr': 1,
      'body.ar': 1,
    },
  },
);

const Lesson = mongoose.models.Lesson || mongoose.model('Lesson', lessonSchema);

export default Lesson;
