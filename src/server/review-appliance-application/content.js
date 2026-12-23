export const appliancesApplicationContent = {
  en: {
    pageTitle: 'Review appliance application',
    heading: 'Review appliance application',
    navigation: {
      home: 'Home'
    },
    tableHeaders: {
      applianceName: 'Appliance name',
      applianceId: 'Appliance ID',
      status: 'Status',
      actions: 'Actions'
    },
    continueButton: 'Continue',
    comeBackLater: 'Come back to this later',
    applicantCardTitle: 'Applicant details',
    appliancesCardTitle: 'Appliances for review',
    applicantLabels: {
      companyName: 'Company name',
      companyAddress: 'Company address',
      mainContactName: 'Main contact name',
      mainContactEmail: 'Main contact email',
      mainContactAlternativeEmail: 'Main contact alternative email',
      mainContactTelephone: 'Main contact telephone number'
    },
    notProvided: 'Not provided',

    statusTags: {
      new: {
        text: 'Start review',
        label: 'Not started',
        colour: 'govuk-tag--grey'
      },
      in_review: {
        text: 'Continue review',
        label: 'In progress',
        colour: 'govuk-tag--yellow'
      },
      accepted: {
        text: 'Edit review',
        label: 'Accepted',
        colour: 'govuk-tag--green'
      },
      rejected: {
        text: 'Edit review',
        label: 'Rejected',
        colour: 'govuk-tag--red'
      }
    },

    errors: {
      generic: 'Sorry, there is a problem with the service'
    },

    finishReviewLink: (applicationId) =>
      `/review-appliance-application/${applicationId}/finish-application-review`
  }
}
