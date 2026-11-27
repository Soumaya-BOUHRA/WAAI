import Lesson from '../models/Lesson.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, fallbackSlug, slugify } from '../utils/slug.js';

function isAdmin(req) {
  return req.user?.role === 'admin';
}

function buildSearchFilter(search) {
  const pattern = new RegExp(escapeRegex(search), 'i');
  return {
    $or: [
      { 'title.fr': pattern },
      { 'title.ar': pattern },
      { 'summary.fr': pattern },
      { 'summary.ar': pattern },
    ],
  };
}

export const listLessons = asyncHandler(async (req, res) => {
  const { category, level, status, search, page, limit } = req.query;

  if (status !== 'published' && !isAdmin(req)) {
    throw ApiError.forbidden('Seules les leçons publiées sont accessibles publiquement.');
  }

  const filter = {};

  if (status !== 'all') {
    filter.status = status;
  }
  if (category) {
    filter.category = category;
  }
  if (level) {
    filter.level = level;
  }
  if (search) {
    Object.assign(filter, buildSearchFilter(search));
  }

  const [total, lessons] = await Promise.all([
    Lesson.countDocuments(filter),
    Lesson.find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      lessons,
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

export const getLessonBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const lesson = await Lesson.findOne({ slug }).lean();

  if (!lesson || (lesson.status !== 'published' && !isAdmin(req))) {
    throw ApiError.notFound('Leçon introuvable.');
  }

  res.json({ success: true, data: { lesson } });
});

export const createLesson = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (!payload.slug) {
    payload.slug = slugify(payload.title.fr) || slugify(payload.title.ar) || fallbackSlug();
  }

  const existing = await Lesson.findOne({ slug: payload.slug }).lean();
  if (existing) {
    throw ApiError.conflict('Une leçon utilise déjà ce slug.');
  }

  const lesson = await Lesson.create(payload);

  res.status(201).json({ success: true, data: { lesson } });
});

export const updateLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);

  if (!lesson) {
    throw ApiError.notFound('Leçon introuvable.');
  }

  const payload = req.body;

  if (payload.slug && payload.slug !== lesson.slug) {
    const existing = await Lesson.findOne({ slug: payload.slug, _id: { $ne: lesson._id } }).lean();
    if (existing) {
      throw ApiError.conflict('Une leçon utilise déjà ce slug.');
    }
    lesson.slug = payload.slug;
  }

  if (payload.category !== undefined) lesson.category = payload.category;
  if (payload.level !== undefined) lesson.level = payload.level;
  if (payload.status !== undefined) lesson.status = payload.status;
  if (payload.needsReview !== undefined) lesson.needsReview = payload.needsReview;

  for (const field of ['title', 'summary', 'body']) {
    if (payload[field]) {
      if (payload[field].ar !== undefined) lesson[field].ar = payload[field].ar;
      if (payload[field].fr !== undefined) lesson[field].fr = payload[field].fr;
    }
  }

  if (payload.sources !== undefined) {
    lesson.sources = payload.sources;
  }

  await lesson.save();

  res.json({ success: true, data: { lesson } });
});

export const deleteLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findByIdAndDelete(req.params.id);

  if (!lesson) {
    throw ApiError.notFound('Leçon introuvable.');
  }

  res.json({
    success: true,
    data: { deleted: true, id: lesson._id.toString(), slug: lesson.slug },
  });
});
