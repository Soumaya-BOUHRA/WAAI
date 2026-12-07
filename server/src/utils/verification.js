export const VERIFICATION_STATES = ['draft', 'pending', 'verified'];

export function verificationState({ status, needsReview } = {}) {
  if (status === 'draft') return 'draft';
  return needsReview ? 'pending' : 'verified';
}
