import { patchJson } from '../../common/api/api.js'

/**
 * Saves the chosen public visibility for a fuel (PATCH /fuels/{id}/visibility).
 * The backend owns the rules and recalculates the fuel status.
 *
 * @param {string} fuelId
 * @param {boolean} isVisibleToPublic
 * @param {{name: string, email: string}} reviewedBy - the signed-in user
 */
export async function saveFuelVisibility(
  fuelId,
  isVisibleToPublic,
  reviewedBy
) {
  return patchJson(`/fuels/${encodeURIComponent(fuelId)}/visibility`, {
    isVisibleToPublic,
    reviewedBy
  })
}
