import Lesson from '../models/Lesson.js';
import FactCheck from '../models/FactCheck.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicStats = asyncHandler(async (_req, res) => {
  const [lessons, factChecks, users] = await Promise.all([
    Lesson.countDocuments({ status: 'published' }),
    FactCheck.countDocuments(),
    User.countDocuments(),
  ]);

  res.json({
    success: true,
    data: {
      lessons,
      factChecks,
      users,
      initiatives: 0,
    },
  });
});
