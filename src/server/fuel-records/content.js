export const fuelRecordsContent = {
  en: {
    pageTitle: 'Fuel records',
    heading: 'Fuel records',
    searchLabel: 'Search',
    filterTitle: 'Filter by status:',
    emptyMessage: 'No records found.',
    showingLabel: 'Showing',
    ofLabel: 'of',
    recordsLabel: 'records',
    viewLabel: 'View',
    detailFor: (name) => `detail of ${name}`,
    navigation: {
      home: 'Home'
    },
    tableHeaders: {
      fuelId: 'Fuel ID',
      brandName: 'Brand name',
      status: 'Status',
      action: 'Action'
    },
    statusLabels: {
      pending: 'Pending',
      live: 'Live',
      hidden: 'Hidden',
      rejected: 'Rejected'
    },
    statusClasses: {
      pending: 'govuk-tag--yellow',
      live: 'govuk-tag--green',
      hidden: 'govuk-tag--grey',
      rejected: 'govuk-tag--red'
    },
    errors: {
      generic: 'Unable to load fuel records right now.'
    }
  }
}
