import { fetchJson } from '../../common/api/api.js'

export function getFuelForTestResults(fuelId) {
  return fetchJson(`/admin/fuels/${encodeURIComponent(fuelId)}`)
}
