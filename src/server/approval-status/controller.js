import { approvalStatusContent } from './content.js'
import { createLogger } from '../common/helpers/logging/logger.js'
import {
  getApplianceForApprovalStatus,
  getFuelForApprovalStatus,
  updateCertificationStatus,
  updateFuelCertificationStatus
} from './approval-status-data.js'
import {
  buildFormView,
  deriveNewStatus,
  getCurrentStatus
} from './approval-status-helper.js'
import { statusCodes } from '../common/constants/status-codes.js'

const logger = createLogger()
const content = approvalStatusContent.en.pages.approvalStatus

const getDecidedBy = (request, recordId) => {
  const user = request.auth?.credentials?.user
  if (!user?.name || !user?.email) {
    logger.warn(
      `Missing decider name/email in auth credentials for ${recordId}, falling back to unknown reviewer`
    )
  }
  return {
    name: user?.name ?? 'Unknown reviewer',
    email: user?.email ?? 'unknown-reviewer@unknown.gov.uk'
  }
}

/**
 * GET handler - Display the approval status change form (appliances)
 */
export const approvalsStatusController = {
  handler: async (request, h) => {
    const { applianceId, country } = request.params

    try {
      const response = await getApplianceForApprovalStatus(applianceId)

      if (!response?.data) {
        logger.warn(
          `Appliance not found for approval status page: ${applianceId}`
        )
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorLoadingAppliance
          })
          .code(statusCodes.notFound)
      }

      return h.view(
        'approval-status/index',
        buildFormView(response.data, applianceId, country, false, 'appliance')
      )
    } catch (error) {
      logger.error(
        `Error loading approval status page for ${applianceId}:`,
        error
      )
      return h
        .view('error/index', {
          pageTitle: content.errorTitle,
          heading: content.errorTitle,
          message: content.errorLoadingAppliance
        })
        .code(statusCodes.internalServerError)
    }
  }
}

/**
 * POST handler - Handle the approval status change form submission (appliances)
 */
export const approvalsStatusDecisionController = {
  handler: async (request, h) => {
    const { applianceId, country } = request.params
    const { decision } = request.payload

    try {
      const response = await getApplianceForApprovalStatus(applianceId)

      if (!response?.data) {
        logger.warn(
          `Appliance not found for approval status update: ${applianceId}`
        )
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorLoadingAppliance
          })
          .code(statusCodes.notFound)
      }

      const appliance = response.data

      if (!decision) {
        return h
          .view(
            'approval-status/index',
            buildFormView(appliance, applianceId, country, true, 'appliance')
          )
          .code(statusCodes.badRequest)
      }

      if (decision === 'no') {
        return h.redirect(
          `/appliance-record/${encodeURIComponent(applianceId)}`
        )
      }

      const newStatus = deriveNewStatus(
        getCurrentStatus(appliance, country, 'appliance'),
        decision
      )

      if (!newStatus) {
        logger.warn(
          `Could not derive new status: ${applianceId}, ${country}, ${decision}`
        )
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorUpdatingStatus
          })
          .code(statusCodes.badRequest)
      }

      const decidedBy = getDecidedBy(request, applianceId)

      await updateCertificationStatus(
        applianceId,
        country,
        newStatus,
        decidedBy
      )

      logger.info(
        `Certification status updated: ${applianceId} (${country}: ${newStatus})`
      )

      return h.redirect(`/appliance-record/${encodeURIComponent(applianceId)}`)
    } catch (error) {
      logger.error(
        `Error updating certification status for ${applianceId}:`,
        error
      )
      return h
        .view('error/index', {
          pageTitle: content.errorTitle,
          heading: content.errorTitle,
          message: content.errorUpdatingStatus
        })
        .code(statusCodes.internalServerError)
    }
  }
}

/**
 * GET handler - Display the approval status change form (fuels)
 */
export const fuelApprovalStatusController = {
  handler: async (request, h) => {
    const { fuelId, country } = request.params

    try {
      const response = await getFuelForApprovalStatus(fuelId)

      if (!response?.data) {
        logger.warn(`Fuel not found for approval status page: ${fuelId}`)
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorLoadingFuel
          })
          .code(statusCodes.notFound)
      }

      return h.view(
        'approval-status/index',
        buildFormView(response.data, fuelId, country, false, 'fuel')
      )
    } catch (error) {
      if (error.status === statusCodes.notFound) {
        logger.warn(`Fuel not found for approval status page: ${fuelId}`)
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorLoadingFuel
          })
          .code(statusCodes.notFound)
      }

      logger.error(`Error loading approval status page for ${fuelId}:`, error)
      return h
        .view('error/index', {
          pageTitle: content.errorTitle,
          heading: content.errorTitle,
          message: content.errorLoadingFuel
        })
        .code(statusCodes.internalServerError)
    }
  }
}

/**
 * POST handler - Handle the approval status change form submission (fuels)
 */
export const fuelApprovalStatusDecisionController = {
  handler: async (request, h) => {
    const { fuelId, country } = request.params
    const { decision } = request.payload

    try {
      const response = await getFuelForApprovalStatus(fuelId)

      if (!response?.data) {
        logger.warn(`Fuel not found for approval status update: ${fuelId}`)
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorLoadingFuel
          })
          .code(statusCodes.notFound)
      }

      const fuel = response.data

      if (!decision) {
        return h
          .view(
            'approval-status/index',
            buildFormView(fuel, fuelId, country, true, 'fuel')
          )
          .code(statusCodes.badRequest)
      }

      if (decision === 'no') {
        return h.redirect(`/fuel-record/${encodeURIComponent(fuelId)}`)
      }

      const newStatus = deriveNewStatus(
        getCurrentStatus(fuel, country, 'fuel'),
        decision
      )

      if (!newStatus) {
        logger.warn(
          `Could not derive new status: ${fuelId}, ${country}, ${decision}`
        )
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorUpdatingStatus
          })
          .code(statusCodes.badRequest)
      }

      const decidedBy = getDecidedBy(request, fuelId)

      await updateFuelCertificationStatus(fuelId, country, newStatus, decidedBy)

      logger.info(
        `Fuel certification status updated: ${fuelId} (${country}: ${newStatus})`
      )

      return h.redirect(`/fuel-record/${encodeURIComponent(fuelId)}`)
    } catch (error) {
      if (error.status === statusCodes.notFound) {
        logger.warn(`Fuel not found for approval status update: ${fuelId}`)
        return h
          .view('error/index', {
            pageTitle: content.errorTitle,
            heading: content.errorTitle,
            message: content.errorLoadingFuel
          })
          .code(statusCodes.notFound)
      }

      logger.error(
        `Error updating fuel certification status for ${fuelId}:`,
        error
      )
      return h
        .view('error/index', {
          pageTitle: content.errorTitle,
          heading: content.errorTitle,
          message: content.errorUpdatingStatus
        })
        .code(statusCodes.internalServerError)
    }
  }
}
