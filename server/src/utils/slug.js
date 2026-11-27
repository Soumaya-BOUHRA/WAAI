import { randomBytes } from 'node:crypto';

export function slugify(input) {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function fallbackSlug(prefix = 'lecon') {
  return `${prefix}-${randomBytes(4).toString('hex')}`;
}

export function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
