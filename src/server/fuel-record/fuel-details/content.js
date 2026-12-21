export const fuelDetailsContent = {
  en: {
    pageTitle: 'Fuel details',
    heading: 'Fuel details',

    labels: {
      fuelId: 'Fuel ID',
      legacyFuelId: 'Legacy fuel ID',
      brandName: 'Brand name',
      rebrandName: 'Rebranded name',
      additionalBrandNames: 'Additional brand names',
      additionalRebrandNames: 'Additional rebrand names',
      originalFuelManufacturer: 'Original fuel manufacturer',
      originalFuelBrand: 'Original fuel brand',
      originalFuelChanges: 'Details of change to original fuel',
      fuelDescription: 'Fuel description',
      fuelWeight: 'Fuel weight',
      fuelComposition: 'Fuel composition',
      sulphurContent: 'Sulphur content',
      manufacturingProcess: 'Manufacturing process',
      hasQualityControlSystem: 'Monitored quality control system'
    },

    // Legacy fuel IDs are stored without leading zeros (28 is shown as 0028)
    legacyFuelIdLength: 4,

    errors: {
      generic: 'Sorry, there is a problem with the service',
      notFound: 'Fuel record not found'
    }
  }
}
