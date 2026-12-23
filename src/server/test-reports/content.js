export const testReportContent = {
  en: {
    pageTitlePrefix: 'Review test reports for',
    introduction:
      'Review the test reports provided and enter the test results. These will be included in the recommendation to government.',
    privacyNotice: 'Test results will not be made public.',
    sectionHeading: 'Add test results',
    errorSummaryTitle: 'There is a problem',
    passedButton: 'Mark as passed',
    failedButton: 'Mark as failed',
    cancel: 'Cancel',
    backLink: 'Back',
    selectActionError: 'Select an action',
    fields: [
      {
        name: 'ratedOutput',
        label: 'Rated output',
        unit: 'kW',
        emptyMessage: 'Enter the rated output',
        numberMessage: 'The rated output must be a number'
      },
      {
        name: 'testedOutputRated',
        label: 'Tested output - rated',
        unit: 'kW',
        emptyMessage: 'Enter the tested output - rated',
        numberMessage: 'The tested output - rated must be a number'
      },
      {
        name: 'testedOutputLow',
        label: 'Tested output - low',
        unit: 'kW',
        emptyMessage: 'Enter the tested output - low',
        numberMessage: 'The tested output - low must be a number'
      },
      {
        name: 'smokeEmissionOutputRated',
        label: 'Smoke emission output - rated',
        unit: 'grams per hour',
        emptyMessage: 'Enter the smoke emission output - rated',
        numberMessage: 'The smoke emission output - rated must be a number'
      },
      {
        name: 'smokeEmissionOutputLow',
        label: 'Smoke emission output - low',
        unit: 'grams per hour',
        emptyMessage: 'Enter the smoke emission output - low',
        numberMessage: 'The smoke emission output - low must be a number'
      }
    ],
    errors: {
      generic: 'Sorry, there is a problem with the service'
    }
  }
}
