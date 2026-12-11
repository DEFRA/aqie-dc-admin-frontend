import { fuelTestResultsContent } from './content.js'
import { createLogger } from '../../common/helpers/logging/logger.js'
import { getFuelForTestResults } from './test-results-data.js'
import {
  buildSubPageBreadcrumbs,
  buildRecordHref
} from '../fuel-record-helpers.js'
import { statusCodes } from '../../common/constants/status-codes.js'

const logger = createLogger()
const content = fuelTestResultsContent.en

function resolveUnit(value, unit) {
  if (typeof unit === 'object') {
    return value === 1 ? unit.one : unit.other
  }
  return unit
}

function formatValue(value, unit) {
  if (value === null || value === undefined || value === '') {
    return content.notProvided
  }
  return `${value} ${resolveUnit(value, unit)}`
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
    const { data: fuel } = await getFuelForTestResults(fuelId)

    if (!fuel.hasTestResults) {
      return h.redirect(buildRecordHref(fuelId))
    }

    return h.view(
      'fuel-record/test-results/index',
      buildViewModel(fuel, fuelId)
    )
  } catch (error) {
    logger.error(`[fuelTestResults] failed to load ${fuelId}: ${error.message}`)

    if (error.status === statusCodes.notFound) {
      return h
        .view('error/index', { message: content.errors.notFound })
        .code(statusCodes.notFound)
    }

    return h
      .view('error/index', { message: content.errors.generic })
      .code(statusCodes.internalServerError)
  }
}

export { handleFuelTestResultsRequest }
