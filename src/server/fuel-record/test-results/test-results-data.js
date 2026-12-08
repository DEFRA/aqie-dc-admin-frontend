import { fetchJson } from '../../common/api/api.js'

export function getFuelTechnicalReview(fuelId) {
  return fetchJson(`/fuels/${encodeURIComponent(fuelId)}/technical-review`)
}
