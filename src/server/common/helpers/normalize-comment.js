/**
 * Normalises a single comment entry to a display string.
 * Handles null/undefined entries, pre-formatted strings, and structured
 * objects { date, user, role, email, text } so the template stays simple.
 */
export function normalizeComment(comment) {
  if (!comment) return ''
  if (typeof comment === 'string') return comment

  const parts = []
  if (comment.date) parts.push(`[${comment.date}]`)
  if (comment.user && comment.role) {
    parts.push(`${comment.user} / ${comment.role}`)
  } else if (comment.user) {
    parts.push(comment.user)
  }
  if (comment.email) parts.push(`(${comment.email}):`)
  if (comment.text) parts.push(comment.text)
  return parts.join(' ')
}
