import { fuelLegacyCommentsContent } from './content.js'
import { createLogger } from '../../common/helpers/logging/logger.js'
import { normalizeComment } from '../../common/helpers/normalize-comment.js'
import { getFuelRecord } from '../fuel-record-data.js'
import {
  buildSubPageBreadcrumbs,
  buildRecordHref
} from '../fuel-record-helpers.js'
import { statusCodes } from '../../common/constants/status-codes.js'

const logger = createLogger()
const content = fuelLegacyCommentsContent.en

function buildViewModel(fuel, fuelId) {
  const returnHref = buildRecordHref(fuelId)
  const comments = (fuel.legacy?.comments ?? []).map(normalizeComment)
  const { breadcrumbs, returnToRecord } = buildSubPageBreadcrumbs(
    fuel.name,
    returnHref
  )

  return {
    pageTitle: `${content.headingPrefix} ${fuel.name}`,
    heading: `${content.headingPrefix} ${fuel.name}`,
    comments,
    noComments: content.noComments,
    backLink: { href: returnHref },
    returnHref,
    returnToRecord,
    breadcrumbs
  }
}

async function handleFuelLegacyCommentsRequest(request, h) {
  const { fuelId } = request.params

  try {
    const { data: fuel } = await getFuelRecord(fuelId)

    if (!fuel.isLegacyRecord) {
      return h
        .view('error/index', { message: content.errors.notFound })
        .code(statusCodes.notFound)
    }

    return h.view(
      'fuel-record/legacy-comments/index',
      buildViewModel(fuel, fuelId)
    )
  } catch (error) {
    if (error.status === statusCodes.notFound) {
      logger.warn(`[fuelLegacyComments] fuel not found: ${fuelId}`)
      return h
        .view('error/index', { message: content.errors.notFound })
        .code(statusCodes.notFound)
    }
    logger.error(
      `[fuelLegacyComments] failed to load ${fuelId} (status ${error.status ?? 'n/a'}): ${error.message}`
    )
    return h
      .view('error/index', { message: content.errors.generic })
      .code(statusCodes.internalServerError)
  }
}

export const fuelLegacyCommentsController = {
  handler: handleFuelLegacyCommentsRequest
}

export { handleFuelLegacyCommentsRequest }
