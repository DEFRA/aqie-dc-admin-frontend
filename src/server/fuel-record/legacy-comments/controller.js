import { fuelLegacyCommentsContent } from './content.js'
import { createLogger } from '../../common/helpers/logging/logger.js'
import { getFuelTechnicalReview } from '../../common/services/common-fuel-service.js'
import { getLegacyComments } from './legacy-comments-data.js'
import {
  buildSubPageBreadcrumbs,
  buildRecordHref
} from '../fuel-record-helpers.js'
import { statusCodes } from '../../common/constants/status-codes.js'

const logger = createLogger()
const content = fuelLegacyCommentsContent.en

/**
 * Normalises a single comment entry to a display string.
 * Handles both pre-formatted strings and structured objects
 * { date, user, role, email, text } so the template stays simple.
 */
function normalizeComment(comment) {
  if (typeof comment === 'string') return comment

  const parts = []
  if (comment.date) parts.push(`[${comment.date}]`)
  if (comment.user && comment.role) {
    parts.push(`${comment.user} / ${comment.role}`)
  } else if (comment.user) {
    parts.push(comment.user)
  }
  if (comment.email) parts.push(`(${comment.email}):`)
  if (comment.text) parts.push(comment.text)
  return parts.join(' ')
}

function buildViewModel(fuel, comments, fuelId) {
  const returnHref = buildRecordHref(fuelId)
  const normalizedComments = (comments ?? []).map(normalizeComment)
  const { breadcrumbs, returnToRecord } = buildSubPageBreadcrumbs(
    fuel.name,
    returnHref
  )

  return {
    pageTitle: `${content.headingPrefix} ${fuel.name}`,
    heading: `${content.headingPrefix} ${fuel.name}`,
    comments: normalizedComments,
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
    const { data: fuel } = await getFuelTechnicalReview(fuelId)
    const fuelData = await getLegacyComments(fuelId)
    const comments = fuelData.data?.legacy?.comments || []

    return h.view(
      'fuel-record/legacy-comments/index',
      buildViewModel(fuel, comments, fuelId)
    )
  } catch (error) {
    logger.error(
      `[fuelLegacyComments] failed to load ${fuelId}: ${error.message}`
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
