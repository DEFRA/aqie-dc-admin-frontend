import { patchJson, fetchJson } from '../common/api/api.js'

/**
 * Get appliance details for the approval status page
 * @param {string} applianceId - The appliance ID
 * @returns {Promise<Object>} Appliance details
 */
export async function getApplianceForApprovalStatus(applianceId) {
  return fetchJson(`/admin/appliances/${encodeURIComponent(applianceId)}`)
}

/**
 * Update appliance certification status for a country
 * @param {string} applianceId - The appliance ID
 * @param {string} country - Country code (england, scotland, wales, northern-ireland)
 * @param {string} status - New certification status (certified, uncertified, awaiting_decision)
 * @param {Object} decidedBy - User who decided {name, email}
 * @returns {Promise<Object>} Updated appliance
 */
export async function updateCertificationStatus(
  applianceId,
  country,
  status,
  decidedBy
) {
  return patchJson(
    `/appliances/${encodeURIComponent(applianceId)}/certification/${encodeURIComponent(country)}`,
    { status, decidedBy }
  )
}

/**
 * Get fuel details for the approval status page
 * @param {string} fuelId - The fuel ID
 * @returns {Promise<Object>} Fuel details
 */
export async function getFuelForApprovalStatus(fuelId) {
  return fetchJson(`/admin/fuels/${encodeURIComponent(fuelId)}`)
}

/**
 * Update fuel certification status for a country
 * @param {string} fuelId - The fuel ID
 * @param {string} country - Country code (england, scotland, wales, northern-ireland)
 * @param {string} status - New certification status (certified, uncertified, awaiting_decision)
 * @param {Object} decidedBy - User who decided {name, email}
 * @returns {Promise<Object>} Updated fuel
 */
export async function updateFuelCertificationStatus(
  fuelId,
  country,
  status,
  decidedBy
) {
  return patchJson(
    `/fuels/${encodeURIComponent(fuelId)}/certification/${encodeURIComponent(country)}`,
    { status, decidedBy }
  )
}
