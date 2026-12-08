export const fuelTestResultsContent = {
  en: {
    pageTitle: (fuelName) => `Test results for ${fuelName}`,
    heading: (fuelName) => `Test results for ${fuelName}`,
    fields: [
      {
        name: 'smokeEmission',
        label: 'Smoke emission measurement',
        unit: 'grams per hour'
      },
      {
        name: 'sulphurContent',
        label: 'Sulphur content',
        unit: '% of total dry weight'
      }
    ],
    notProvided: 'Not provided',
    errors: {
      generic: 'Sorry, there is a problem with the service'
    }
  }
}
