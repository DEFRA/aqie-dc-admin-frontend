import { fuelApplicationDetailsContent } from './content.js'
import { createLogger } from '../../common/helpers/logging/logger.js'
import {
  getFuelDetail,
  getApplicationDetails
} from './application-details-data.js'
import {
  buildSummaryRows,
  buildLegacySummaryRows
} from './application-details-rows.js'
import { buildSubPageBreadcrumbs } from '../fuel-record-helpers.js'
import { statusCodes } from '../../common/constants/status-codes.js'

const logger = createLogger()
const content = fuelApplicationDetailsContent.en

function buildViewModel(fuel, application, fuelId) {
  const returnHref = `/fuel-record/${encodeURIComponent(fuelId)}`
  // Legacy: title comes from the legacy reference string on the fuel record.
  // Non-legacy: title comes from the application document's own id.
  const displayId = fuel.isLegacyRecord
    ? fuel.legacy?.applicationId
    : application.id
  const title = content.formatTitle(displayId)
  const { breadcrumbs, returnToRecord } = buildSubPageBreadcrumbs(
    fuel.name,
    returnHref
  )

  return {
    pageTitle: title,
    heading: title,
    // Non-legacy: all applicant fields come from the application document.
    // Legacy: only fuel record data is available.
    summaryRows: fuel.isLegacyRecord
      ? buildLegacySummaryRows(fuel)
      : buildSummaryRows(fuel, application),
    backLink: { href: returnHref },
    returnHref,
    returnToRecord,
    breadcrumbs
  }
}

async function handleFuelApplicationDetailsRequest(request, h) {
  const { fuelId } = request.params

  try {
    const { data: fuel } = await getFuelDetail(fuelId)
    // Legacy records have no document in /applications: legacy.applicationId
    // is a legacy reference (e.g. CAA-EA-00001720), so everything shown comes
    // from the fuel record itself.
    const applicationId = fuel.isLegacyRecord ? undefined : fuel.applicationId
    const application = applicationId
      ? (await getApplicationDetails(applicationId)).data
      : {}

    return h.view(
      'fuel-record/application-details/index',
      buildViewModel(fuel, application, fuelId)
    )
  } catch (error) {
    logger.error(
      `[fuelApplicationDetails] failed to load ${fuelId}: ${error.message}`
    )
    return h
      .view('error/index', { message: content.errors.generic })
      .code(statusCodes.internalServerError)
  }
}

export const fuelApplicationDetailsController = {
  handler: handleFuelApplicationDetailsRequest
}

export { handleFuelApplicationDetailsRequest }
