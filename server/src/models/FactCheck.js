import mongoose from 'mongoose';

export const FACT_CHECK_CHECKABILITY = [
  'verifiable',
  'partially_verifiable',
  'not_verifiable',
  'opinion',
];

const claimSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 500 },
    checkability: {
      type: String,
      enum: FACT_CHECK_CHECKABILITY,
      required: true,
    },
    redFlags: { type: [String], default: [] },
    verificationSteps: { type: [String], default: [] },
  },
  { _id: false },
);

const resultSchema = new mongoose.Schema(
  {
    summary: { type: String, required: true, trim: true, maxlength: 2000 },
    claims: { type: [claimSchema], default: [] },
    manipulationTechniques: { type: [String], default: [] },
    caveats: { type: [String], default: [] },
  },
  { _id: false },
);

const factCheckSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: { type: String, required: true, trim: true, maxlength: 8000 },
    language: { type: String, enum: ['ar', 'fr'], required: true },
    result: { type: resultSchema, required: true },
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

factCheckSchema.index({ user: 1, createdAt: -1 });

const FactCheck = mongoose.models.FactCheck || mongoose.model('FactCheck', factCheckSchema);

export default FactCheck;
