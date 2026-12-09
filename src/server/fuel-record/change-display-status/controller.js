/**
 * Controller for the fuel public visibility change flow (hide / make live).
 *
 * The current state is read from the admin fuel record; the choice is saved through the
 * backend visibility endpoint, which also recalculates the fuel status.
 */
import { createLogger } from '../../common/helpers/logging/logger.js'
import { statusCodes } from '../../common/constants/status-codes.js'
import { getFuelRecord } from '../fuel-record-data.js'
import { changeDisplayStatusContent } from './content.js'
import { saveFuelVisibility } from './change-display-status-data.js'

const logger = createLogger()
const content = changeDisplayStatusContent.en

const fuelRecordPath = (fuelId) => `/fuel-record/${encodeURIComponent(fuelId)}`

const buildViewModel = (fuelId, fuel, error) => {
  const heading = content.heading(
    fuel.name || content.defaultFuelName,
    fuel.isVisibleToPublic
  )

  return {
    pageTitle: error ? `Error: ${heading}` : content.pageTitle,
    heading,
    description: content.description(fuel.isVisibleToPublic),
    question: content.question(fuel.isVisibleToPublic),
    confirmText: content.confirm,
    cancelText: content.cancel,
    cancelHref: fuelRecordPath(fuelId),
    formAction: `${fuelRecordPath(fuelId)}/change-display-status`,
    content,
    visibilityItems: content.visibilityItems(fuel.isVisibleToPublic),
    error
  }
}

const renderError = (h, error) => {
  const notFound = error.status === statusCodes.notFound
  return h
    .view('error/index', {
      message: notFound ? content.errors.notFound : content.errors.generic
    })
    .code(notFound ? statusCodes.notFound : statusCodes.internalServerError)
}

// Visibility can only change once the fuel is certified in at least one country.
const loadTogglableFuel = async (fuelId) => {
  const response = await getFuelRecord(fuelId)
  if (!response.success) {
    const error = new Error(response.message)
    error.status = response.notFound
      ? statusCodes.notFound
      : statusCodes.internalServerError
    throw error
  }
  return response.data.canTogglePublicVisibility ? response.data : null
}

export const handleGetChangeDisplayStatusPage = async (request, h) => {
  const { fuelId } = request.params

  try {
    const fuel = await loadTogglableFuel(fuelId)
    if (!fuel) {
      return h.redirect(fuelRecordPath(fuelId))
    }
    return h.view('change-display-status/index', buildViewModel(fuelId, fuel))
  } catch (error) {
    logger.error(
      `[fuelChangeDisplayStatus.GET] Failed to load ${fuelId} (status ${error.status ?? 'n/a'}): ${error.message}`
    )
    return renderError(h, error)
  }
}

export const handlePostChangeDisplayStatusPage = async (request, h) => {
  const { fuelId } = request.params
  const { isVisibleToPublic } = request.payload

  try {
    const fuel = await loadTogglableFuel(fuelId)
    if (!fuel) {
      return h.redirect(fuelRecordPath(fuelId))
    }

    if (isVisibleToPublic === undefined) {
      const error = {
        message: content.errors.selectionRequired(fuel.isVisibleToPublic),
        href: '#isVisibleToPublic'
      }
      return h
        .view(
          'change-display-status/index',
          buildViewModel(fuelId, fuel, error)
        )
        .code(statusCodes.badRequest)
    }

    const newVisibility = isVisibleToPublic === 'true'
    if (newVisibility !== fuel.isVisibleToPublic) {
      const user = request.auth.credentials.user ?? {}
      await saveFuelVisibility(fuelId, newVisibility, {
        name: user.name ?? 'Unknown reviewer',
        email: user.email ?? 'unknown-reviewer@unknown.gov.uk'
      })
    }

    return h.redirect(fuelRecordPath(fuelId))
  } catch (error) {
    logger.error(
      `[fuelChangeDisplayStatus.POST] Failed to change display status for ${fuelId} (status ${error.status ?? 'n/a'}): ${error.message}`
    )
    return renderError(h, error)
  }
}

export const changeDisplayStatusController = {
  handler: handleGetChangeDisplayStatusPage
}

export const changeDisplayStatusSubmitController = {
  handler: handlePostChangeDisplayStatusPage
}
