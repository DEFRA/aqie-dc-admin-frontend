import { fetchJson } from '../../common/api/api.js'

/**
 * Fetches the fuel record by ID.
 * Used to retrieve legacy.comments field.
 */
export async function getLegacyComments(fuelId) {
  return fetchJson(`/admin/fuels/${encodeURIComponent(fuelId)}`)
}
