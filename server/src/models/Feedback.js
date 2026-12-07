import mongoose from 'mongoose';

export const FEEDBACK_TARGET_TYPES = ['institution', 'lesson', 'other'];

const feedbackSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: FEEDBACK_TARGET_TYPES,
      required: true,
    },
    targetSlug: { type: String, trim: true, maxlength: 120, default: '' },
    message: { type: String, trim: true, required: true, maxlength: 1000 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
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

feedbackSchema.index({ createdAt: -1 });

const Feedback =
  mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema);

export default Feedback;
