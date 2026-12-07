export function institutionVerification(institution) {
  if (!institution) return 'pending'
  if (institution.verification) return institution.verification
  if (institution.status === 'draft') return 'draft'
  return institution.needsReview ? 'pending' : 'verified'
}
