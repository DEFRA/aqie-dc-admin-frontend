import { fuelTestResultsContent } from './content.js'
import { createLogger } from '../../common/helpers/logging/logger.js'
import { getFuelTechnicalReview } from './test-results-data.js'
import {
  buildSubPageBreadcrumbs,
  buildRecordHref
} from '../fuel-record-helpers.js'
import { statusCodes } from '../../common/constants/status-codes.js'

const logger = createLogger()
const content = fuelTestResultsContent.en

function formatValue(value, unit) {
  if (value === null || value === undefined || value === '') {
    return content.notProvided
  }
  return `${value} ${unit}`
}

export function buildSummaryRows(testResults) {
  return content.fields.map(({ name, label, unit }) => ({
    key: { text: label },
    value: { text: formatValue(testResults?.[name], unit) }
  }))
}

function buildViewModel(fuel, fuelId) {
  const returnHref = buildRecordHref(fuelId)
  const { breadcrumbs, returnToRecord } = buildSubPageBreadcrumbs(
    fuel.name,
    returnHref
  )

  return {
    pageTitle: content.pageTitle(fuel.name),
    heading: content.heading(fuel.name),
    summaryRows: buildSummaryRows(fuel.testResults),
    backLink: { href: returnHref },
    returnHref,
    returnToRecord,
    breadcrumbs
  }
}

async function handleFuelTestResultsRequest(request, h) {
  const { fuelId } = request.params

  try {
    const { data: fuel } = await getFuelTechnicalReview(fuelId)

    return h.view(
      'fuel-record/test-results/index',
      buildViewModel(fuel, fuelId)
    )
  } catch (error) {
    logger.error(`[fuelTestResults] failed to load ${fuelId}: ${error.message}`)
    return h
      .view('error/index', { message: content.errors.generic })
      .code(statusCodes.internalServerError)
  }
}

export const fuelTestResultsController = {
  handler: handleFuelTestResultsRequest
}

export { handleFuelTestResultsRequest }
