import Feedback from '../models/Feedback.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeUserText } from '../utils/sanitize.js';

export const createFeedback = asyncHandler(async (req, res) => {
  const { targetType, targetSlug, email } = req.body;
  const message = sanitizeUserText(req.body.message, 1000);

  const feedback = await Feedback.create({
    targetType,
    targetSlug: targetSlug || '',
    message,
    email: email || '',
  });

  res.status(201).json({
    success: true,
    data: {
      feedback: {
        id: feedback._id.toString(),
        targetType: feedback.targetType,
        targetSlug: feedback.targetSlug,
        message: feedback.message,
        createdAt: feedback.createdAt,
      },
    },
  });
});

export const listFeedback = asyncHandler(async (_req, res) => {
  const items = await Feedback.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  res.json({
    success: true,
    data: {
      feedback: items,
      total: items.length,
    },
  });
});
