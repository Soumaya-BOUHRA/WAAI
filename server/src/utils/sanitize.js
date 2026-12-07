export function sanitizePlainText(value) {
  if (typeof value !== 'string') {
    return value;
  }

  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncateText(value, maxChars) {
  if (typeof value !== 'string' || maxChars <= 0) {
    return '';
  }

  const chars = Array.from(value);
  if (chars.length <= maxChars) {
    return value;
  }

  return `${chars.slice(0, maxChars).join('').trimEnd()}…`;
}

export function sanitizeUserText(value, maxChars = 4000) {
  if (typeof value !== 'string') {
    return '';
  }

  const cleaned = value
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return Array.from(cleaned).slice(0, maxChars).join('').trim();
}

export function clipAtWord(value, maxChars) {
  if (typeof value !== 'string') {
    return '';
  }

  if (Array.from(value).length <= maxChars) {
    return value;
  }

  const sliced = Array.from(value).slice(0, maxChars).join('');
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxChars * 0.6 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

function splitName(user) {
  const full = typeof user.name === 'string' ? user.name.trim() : '';
  const parts = full.split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  };
}

export function publicUser(user) {
  const fallback = splitName(user);

  return {
    id: user._id.toString(),
    name: user.name,
    firstName: user.firstName || fallback.firstName,
    lastName: user.lastName || fallback.lastName,
    displayName: user.displayName,
    email: user.email,
    role: user.role,
    language: user.language,
    provider: user.provider || 'local',
    avatarUrl: user.avatarUrl || '',
    bio: user.bio || '',
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt || null,
    stats: {
      favorites: Array.isArray(user.favorites) ? user.favorites.length : 0,
      completedLessons: Array.isArray(user.completedLessons)
        ? user.completedLessons.length
        : 0,
    },
  };
}
