import { fetchJson } from '../../common/api/api.js'

/**
 * Fetches one page (10 entries) of a fuel's action history, newest first.
 *
 * @param {string} fuelId
 * @param {number} [page]
 * @returns {Promise<{ success: boolean, data: { id: string, name: string, actions: Array<{ id: string, description: string, completedBy: string, completedAt: string }> }, pagination: { page: number, limit: number, total: number, totalPages: number } }>}
 */
export async function getFuelActionHistory(fuelId, page = 1) {
  return fetchJson(
    `/api/admin/fuels/${encodeURIComponent(fuelId)}/action-history?page=${encodeURIComponent(page)}`
  )
}
