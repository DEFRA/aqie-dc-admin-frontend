export const applianceRecordsContent = {
  en: {
    pageTitle: 'Appliance records',
    heading: 'Appliance records',
    searchLabel: 'Search',
    filterTitle: 'Filter by status:',
    emptyMessage: 'No appliance records found.',
    showingLabel: 'Showing',
    ofLabel: 'of',
    recordsLabel: 'records',
    viewLabel: 'View',
    detailsFor: (name) => `details of ${name}`,
    tableHeaders: {
      applianceId: 'Appliance ID',
      applianceName: 'Appliance name',
      status: 'Status',
      action: 'Action'
    },
    navigation: {
      home: 'Home'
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
      generic: 'Unable to load appliance records right now.'
    }
  }
}
