import mongoose from 'mongoose';

export const INSTITUTION_KINDS = ['text', 'institution', 'family'];
export const INSTITUTION_STATUSES = ['draft', 'published'];
export const SOURCE_TYPES = [
  'legal-text',
  'official-report',
  'study',
  'press',
  'other',
];
export const FINDING_KINDS = ['data', 'report', 'study', 'event'];

const localizedTextSchema = new mongoose.Schema(
  {
    ar: { type: String, trim: true, default: '' },
    fr: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

function isHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const sourceSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true, maxlength: 200 },
    publisher: { type: String, trim: true, maxlength: 200, default: '' },
    url: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: '',
      validate: {
        validator: isHttpUrl,
        message: 'La source doit utiliser une URL http(s).',
      },
    },
    date: { type: String, trim: true, maxlength: 60, default: '' },
    type: { type: String, enum: SOURCE_TYPES, default: 'other' },
    accessedAt: { type: Date, default: null },
  },
  { _id: false },
);

const topicSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      trim: true,
      required: true,
      lowercase: true,
      maxlength: 80,
    },
    label: { type: localizedTextSchema, required: true },
    body: { type: localizedTextSchema, required: true },
    sources: { type: [sourceSchema], default: [] },
  },
  { _id: false },
);

const findingSchema = new mongoose.Schema(
  {
    statement: { type: localizedTextSchema, required: true },
    kind: { type: String, enum: FINDING_KINDS, default: 'report' },
    source: { type: sourceSchema, required: true },
  },
  { _id: false },
);

const viewpointSchema = new mongoose.Schema(
  {
    holder: { type: localizedTextSchema, required: true },
    position: { type: localizedTextSchema, required: true },
    source: { type: sourceSchema, required: true },
  },
  { _id: false },
);

const keyTermSchema = new mongoose.Schema(
  {
    term: { type: localizedTextSchema, required: true },
    meaning: { type: localizedTextSchema, required: true },
  },
  { _id: false },
);

const realitySchema = new mongoose.Schema(
  {
    findings: { type: [findingSchema], default: [] },
    viewpoints: { type: [viewpointSchema], default: [] },
    note: { type: localizedTextSchema, default: () => ({ ar: '', fr: '' }) },
  },
  { _id: false },
);

const institutionSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    kind: {
      type: String,
      enum: INSTITUTION_KINDS,
      default: 'institution',
    },
    parent: { type: String, trim: true, lowercase: true, default: null },
    order: { type: Number, default: 0 },
    icon: { type: String, trim: true, default: 'landmark', maxlength: 60 },
    name: { type: localizedTextSchema, required: true },
    tagline: { type: localizedTextSchema, required: true },
    definition: { type: localizedTextSchema, required: true },
    role: { type: localizedTextSchema, required: true },
    stakes: { type: localizedTextSchema, required: true },
    limits: { type: localizedTextSchema, required: true },
    topics: { type: [topicSchema], default: [] },
    reality: { type: realitySchema, default: () => ({}) },
    keyTerms: { type: [keyTermSchema], default: [] },
    sources: { type: [sourceSchema], default: [] },
    related: { type: [String], default: [] },
    lessons: { type: [String], default: [] },
    needsReview: { type: Boolean, default: true },
    lastReviewedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: INSTITUTION_STATUSES,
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

institutionSchema.index({ status: 1, kind: 1, order: 1 });
institutionSchema.index({ parent: 1, order: 1 });
institutionSchema.index(
  {
    'name.fr': 'text',
    'name.ar': 'text',
    'tagline.fr': 'text',
    'tagline.ar': 'text',
    'definition.fr': 'text',
    'definition.ar': 'text',
    'role.fr': 'text',
    'role.ar': 'text',
    'stakes.fr': 'text',
    'stakes.ar': 'text',
    'limits.fr': 'text',
    'limits.ar': 'text',
    'topics.label.fr': 'text',
    'topics.label.ar': 'text',
    'topics.body.fr': 'text',
    'topics.body.ar': 'text',
  },
  {
    name: 'institutions_text',
    default_language: 'none',
    weights: {
      'name.fr': 6,
      'name.ar': 6,
      'tagline.fr': 4,
      'tagline.ar': 4,
      'definition.fr': 2,
      'definition.ar': 2,
      'topics.label.fr': 3,
      'topics.label.ar': 3,
      'topics.body.fr': 1,
      'topics.body.ar': 1,
    },
  },
);

const Institution =
  mongoose.models.Institution ||
  mongoose.model('Institution', institutionSchema);

export default Institution;
