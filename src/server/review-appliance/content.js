export const applianceReviewContent = {
  en: {
    heading: (modelName) => `Review ${modelName}`,
    documentationHeading: 'Review documentation',
    listingHeading: 'Prepare public listing',
    acceptButton: 'Accept appliance',
    rejectButton: 'Reject appliance',
    saveForLater: 'Save and come back later',
    applicationsHeading: 'Appliance applications',
    homeText: 'Home',
    reviewApplicationText: (applicationId) =>
      `Review appliance application ${applicationId}`,

    documentationTasks: [
      {
        key: 'testReports',
        title: 'Review test reports',
        path: 'test-reports'
      },
      {
        key: 'technicalDrawings',
        title: 'Review technical drawings',
        path: 'technical-drawings'
      },
      {
        key: 'conformityMark',
        title: 'Review conformity mark',
        path: 'conformity-mark'
      },
      {
        key: 'instructionManual',
        title: 'Review instruction manual',
        path: 'instruction-manual'
      }
    ],

    listingTasks: [
      {
        key: 'applianceDetails',
        title: 'Check appliance details',
        path: 'appliance-details'
      },
      {
        key: 'permittedFuels',
        title: 'Check permitted fuels',
        path: 'permitted-fuels'
      },
      {
        key: 'additionalConditions',
        title: 'Enter additional conditions',
        path: 'additional-conditions'
      }
    ], // Ready-made govukTaskList status objects. Documentation checks are
    // tri-state; listing checks are binary.

    documentationStatuses: {
      passed: { tag: { text: 'Passed', classes: 'govuk-tag--green' } },
      failed: { tag: { text: 'Failed', classes: 'govuk-tag--red' } },
      notReviewed: { text: 'Not reviewed' }
    },

    listingStatuses: {
      completed: { tag: { text: 'Completed', classes: 'govuk-tag--blue' } },
      notCompleted: { text: 'Not completed' }
    },

    incompleteReview: {
      heading: 'Incomplete review',
      intro: (modelName) =>
        `You cannot accept ${modelName} for government approval until:`,
      conditions: [
        'all supporting documents are marked as Passed',
        'all tasks for preparing the public listing are marked as Completed'
      ],
      returnLink: (modelName) => `Return to ${modelName} review`
    },

    errors: {
      generic: 'Sorry, there is a problem with the service'
    }
  }
}
