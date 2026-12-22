const NOT_PROVIDED = 'Not provided'

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function formatBoolean(value) {
  if (value === true) {
    return 'Yes'
  }

  if (value === false) {
    return 'No'
  }

  return NOT_PROVIDED
}

export function valueText(value) {
  if (value === undefined || value === null || value === '') {
    return NOT_PROVIDED
  }

  return `${value}`
}
