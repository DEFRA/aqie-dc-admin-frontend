import { fetchJson } from '../../common/api/api.js'

/**
 * Fetches the full fuel record by ID.
 * Company name, company address, and main contact details live on the
 * fuel record, not the application record.
 */
export async function getFuelDetail(fuelId) {
  return fetchJson(`/fuels/${encodeURIComponent(fuelId)}`)
}

/**
 * Fetches the full application record by ID.
 * Returns submittedAt and linkedItems (fuels in this application).
 */
export async function getApplicationDetails(applicationId) {
  return fetchJson(`/applications/${encodeURIComponent(applicationId)}`)
}
