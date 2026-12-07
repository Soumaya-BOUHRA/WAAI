import Institution from '../models/Institution.js';
import Lesson from '../models/Lesson.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { institutionReadingMinutes, lessonReadingMinutes } from '../utils/readingTime.js';
import { verificationState } from '../utils/verification.js';

function isAdmin(req) {
  return req.user?.role === 'admin';
}

function topicBadges(institution) {
  return (institution.topics || []).map((topic) => ({
    slug: topic.slug,
    label: topic.label,
  }));
}

function toSummary(institution) {
  return {
    slug: institution.slug,
    kind: institution.kind,
    parent: institution.parent || null,
    order: institution.order ?? 0,
    icon: institution.icon || 'landmark',
    name: institution.name,
    tagline: institution.tagline,
    badges: topicBadges(institution),
    needsReview: Boolean(institution.needsReview),
    lastReviewedAt: institution.lastReviewedAt || null,
    verification: verificationState(institution),
    updatedAt: institution.updatedAt || null,
    readingMinutes: institutionReadingMinutes(institution),
    sourcesCount: Array.isArray(institution.sources) ? institution.sources.length : 0,
    status: institution.status,
  };
}

function lessonSummary(lesson) {
  return {
    slug: lesson.slug,
    title: lesson.title,
    summary: lesson.summary,
    category: lesson.category,
    needsReview: Boolean(lesson.needsReview),
    updatedAt: lesson.updatedAt || null,
    readingMinutes: lessonReadingMinutes(lesson),
    sourcesCount: Array.isArray(lesson.sources) ? lesson.sources.length : 0,
  };
}

export const listInstitutions = asyncHandler(async (req, res) => {
  const { status, kind, parent } = req.query;

  if (status !== 'published' && !isAdmin(req)) {
    throw ApiError.forbidden(
      'Seules les fiches publiées sont accessibles publiquement.',
    );
  }

  const filter = {};
  if (status !== 'all') filter.status = status;
  if (kind) filter.kind = kind;
  if (parent) filter.parent = parent;

  const institutions = await Institution.find(filter)
    .sort({ order: 1, 'name.fr': 1 })
    .lean();

  res.json({
    success: true,
    data: {
      institutions: institutions.map(toSummary),
      total: institutions.length,
    },
  });
});

export const getInstitutionBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const institution = await Institution.findOne({ slug }).lean();

  if (!institution || (institution.status !== 'published' && !isAdmin(req))) {
    throw ApiError.notFound('Fiche institution introuvable.');
  }

  const [children, related, parentInstitution, lessons] = await Promise.all([
    institution.kind === 'family'
      ? Institution.find({ parent: institution.slug, status: 'published' })
          .sort({ order: 1, 'name.fr': 1 })
          .lean()
      : [],
    institution.related?.length
      ? Institution.find({
          slug: { $in: institution.related },
          status: 'published',
        })
          .sort({ order: 1, 'name.fr': 1 })
          .lean()
      : [],
    institution.parent
      ? Institution.findOne({ slug: institution.parent, status: 'published' }).lean()
      : null,
    institution.lessons?.length
      ? Lesson.find({
          slug: { $in: institution.lessons },
          status: 'published',
        })
          .sort({ createdAt: 1 })
          .lean()
      : [],
  ]);

  res.json({
    success: true,
    data: {
      institution: { ...institution, verification: verificationState(institution) },
      readingMinutes: institutionReadingMinutes(institution),
      children: children.map(toSummary),
      related: related.map(toSummary),
      parentInstitution: parentInstitution ? toSummary(parentInstitution) : null,
      lessons: lessons.map(lessonSummary),
    },
  });
});

export const createInstitution = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (payload.needsReview === false && payload.lastReviewedAt === undefined) {
    payload.lastReviewedAt = new Date();
  }

  const existing = await Institution.findOne({ slug: payload.slug }).lean();
  if (existing) {
    throw ApiError.conflict('Une fiche utilise déjà ce slug.');
  }

  if (payload.parent) {
    const parent = await Institution.findOne({ slug: payload.parent }).lean();
    if (!parent) {
      throw ApiError.badRequest('La fiche parente est introuvable.');
    }
  }

  const institution = await Institution.create(payload);
  res.status(201).json({
    success: true,
    data: { institution: serializeInstitution(institution) },
  });
});

function serializeInstitution(institution) {
  return {
    ...institution.toJSON(),
    verification: verificationState(institution),
  };
}

function mergeLocalized(current, next) {
  if (!next) return current;
  return {
    fr: next.fr !== undefined ? next.fr : current?.fr || '',
    ar: next.ar !== undefined ? next.ar : current?.ar || '',
  };
}

export const updateInstitution = asyncHandler(async (req, res) => {
  const institution = await Institution.findById(req.params.id);

  if (!institution) {
    throw ApiError.notFound('Fiche institution introuvable.');
  }

  const payload = req.body;

  if (payload.slug && payload.slug !== institution.slug) {
    const existing = await Institution.findOne({
      slug: payload.slug,
      _id: { $ne: institution._id },
    }).lean();
    if (existing) {
      throw ApiError.conflict('Une fiche utilise déjà ce slug.');
    }
    institution.slug = payload.slug;
  }

  if (payload.parent !== undefined) {
    if (payload.parent) {
      const parent = await Institution.findOne({ slug: payload.parent }).lean();
      if (!parent) {
        throw ApiError.badRequest('La fiche parente est introuvable.');
      }
    }
    institution.parent = payload.parent || null;
  }

  for (const field of ['kind', 'order', 'icon', 'status']) {
    if (payload[field] !== undefined) institution[field] = payload[field];
  }

  if (payload.needsReview !== undefined) {
    institution.needsReview = payload.needsReview;
    if (payload.lastReviewedAt === undefined) {
      institution.lastReviewedAt = payload.needsReview ? null : new Date();
    }
  }

  if (payload.lastReviewedAt !== undefined) {
    institution.lastReviewedAt = payload.lastReviewedAt
      ? new Date(payload.lastReviewedAt)
      : null;
  }

  for (const field of ['name', 'tagline', 'definition', 'role', 'stakes', 'limits']) {
    if (payload[field] !== undefined) {
      institution[field] = mergeLocalized(institution[field], payload[field]);
    }
  }

  for (const field of ['topics', 'keyTerms', 'sources', 'related', 'lessons']) {
    if (payload[field] !== undefined) institution[field] = payload[field];
  }

  if (payload.reality !== undefined) {
    institution.reality = {
      findings: payload.reality.findings ?? institution.reality?.findings ?? [],
      viewpoints: payload.reality.viewpoints ?? institution.reality?.viewpoints ?? [],
      note: payload.reality.note
        ? mergeLocalized(institution.reality?.note, payload.reality.note)
        : institution.reality?.note || { ar: '', fr: '' },
    };
  }

  await institution.save();
  res.json({
    success: true,
    data: { institution: serializeInstitution(institution) },
  });
});

export const updateInstitutionVerification = asyncHandler(async (req, res) => {
  const institution = await Institution.findById(req.params.id);

  if (!institution) {
    throw ApiError.notFound('Fiche institution introuvable.');
  }

  const { state, lastReviewedAt } = req.body;

  if (state === 'draft') {
    institution.status = 'draft';
    institution.needsReview = true;
    institution.lastReviewedAt = null;
  } else if (state === 'pending') {
    institution.status = 'published';
    institution.needsReview = true;
    institution.lastReviewedAt = null;
  } else {
    institution.status = 'published';
    institution.needsReview = false;
    institution.lastReviewedAt = lastReviewedAt
      ? new Date(lastReviewedAt)
      : new Date();
  }

  await institution.save();
  res.json({
    success: true,
    data: { institution: serializeInstitution(institution) },
  });
});

export const deleteInstitution = asyncHandler(async (req, res) => {
  const institution = await Institution.findByIdAndDelete(req.params.id);

  if (!institution) {
    throw ApiError.notFound('Fiche institution introuvable.');
  }

  res.json({
    success: true,
    data: {
      deleted: true,
      id: institution._id.toString(),
      slug: institution.slug,
    },
  });
});
