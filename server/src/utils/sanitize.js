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

export function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    displayName: user.displayName,
    email: user.email,
    role: user.role,
    language: user.language,
    createdAt: user.createdAt,
  };
}
