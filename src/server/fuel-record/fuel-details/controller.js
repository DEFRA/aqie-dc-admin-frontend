import { fuelDetailsContent } from './content.js'
import { createLogger } from '../../common/helpers/logging/logger.js'
import { getFuelRecord } from '../fuel-record-data.js'
import { buildFuelDetailsRows } from './fuel-details-rows.js'
import {
  buildSubPageBreadcrumbs,
  buildRecordHref
} from '../fuel-record-helpers.js'
import { statusCodes } from '../../common/constants/status-codes.js'

const logger = createLogger()
const content = fuelDetailsContent.en

function buildViewModel(fuel, fuelId) {
  const returnHref = buildRecordHref(fuelId)
  const { breadcrumbs, returnToRecord } = buildSubPageBreadcrumbs(
    fuel.name,
    returnHref
  )

  return {
    pageTitle: content.pageTitle,
    heading: content.heading,
    summaryRows: buildFuelDetailsRows(fuel),
    backLink: { href: returnHref },
    returnHref,
    returnToRecord,
    breadcrumbs
  }
}

async function handleFuelDetailsRequest(request, h) {
  const { fuelId } = request.params

  try {
    const { data: fuel } = await getFuelRecord(fuelId)

    return h.view(
      'fuel-record/fuel-details/index',
      buildViewModel(fuel, fuelId)
    )
  } catch (error) {
    if (error.status === statusCodes.notFound) {
      logger.warn(`[fuelRecordDetails] fuel not found: ${fuelId}`)
      return h
        .view('error/index', { message: content.errors.notFound })
        .code(statusCodes.notFound)
    }
    logger.error(
      `[fuelRecordDetails] failed to load ${fuelId} (status ${error.status ?? 'n/a'}): ${error.message}`
    )
    return h
      .view('error/index', { message: content.errors.generic })
      .code(statusCodes.internalServerError)
  }
}

export const fuelDetailsController = {
  handler: handleFuelDetailsRequest
}

export { handleFuelDetailsRequest }
