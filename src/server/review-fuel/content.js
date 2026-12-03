import { formatApplicationId } from '../../config/nunjucks/filters/format-application-id.js'

/**
 * Shared user-facing copy for the fuel review page.
 * Keep all route-specific strings here so the templates stay data-driven and the
 * task labels remain consistent across Manufacturer and Rebrand flows.
 */
export const reviewFuelContent = {
  en: {
    heading: (fuelName) => `Review ${fuelName}`,
    manufacturerHeading: 'Review test reports',
    rebrandHeading: 'Review letter from manufacturer',
    listingHeading: 'Prepare public listing',
    manufacturerTaskTitle: 'Add test results',
    rebrandTaskTitle: 'Review letter from original manufacturer',
    checkFuelDetailsTitle: 'Check fuel details',
    addFuelDescriptionTitle: 'Add fuel description',
    acceptButton: 'Accept fuel',
    rejectButton: 'Reject fuel',
    saveForLater: 'Save and come back later',
    notReviewed: 'Not reviewed',
    notCompleted: 'Not completed',
    completed: 'Completed',
    documentationStatuses: {
      passed: { tag: { text: 'Passed', classes: 'govuk-tag--green' } },
      failed: { tag: { text: 'Failed', classes: 'govuk-tag--red' } },
      notReviewed: { text: 'Not reviewed' }
    },
    applicationsHeading: 'Fuel applications',
    incompleteReview: {
      heading: 'Incomplete review',
      intro: (fuelName) =>
        `You cannot accept ${fuelName} for government approval until:`,
      conditions: {
        manufacture: [
          'test results have been added and marked as Passed',
          'fuel details review has been marked as Completed'
        ],
        rebrand: [
          'letter from manufacturer is marked as Passed',
          'all tasks for preparing the public listing are marked as Completed'
        ]
      },
      returnLink: (fuelName) => `Return to ${fuelName} review`,
      applicationBreadcrumb: (applicationId) =>
        `Review fuel application ${formatApplicationId(applicationId)}`
    },
    navigation: {
      home: 'Home',
      fuelApplications: 'Fuel applications',
      back: 'Back'
    },
    links: {
      testResults: (fuelId) =>
        `/review-fuel/${encodeURIComponent(fuelId)}/test-results`,
      fuelDetails: (fuelId) =>
        `/review-fuel/${encodeURIComponent(fuelId)}/fuel-details`,
      manufacturerLetter: (fuelId) =>
        `/review-fuel/${encodeURIComponent(fuelId)}/manufacturer-letter`,
      fuelDescription: (fuelId) =>
        `/review-fuel/${encodeURIComponent(fuelId)}/fuel-description`
    },
    errors: {
      generic: 'Sorry, there is a problem with the service'
    }
  }
}
