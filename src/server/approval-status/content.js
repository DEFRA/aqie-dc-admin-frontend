export const approvalStatusContent = {
  en: {
    pages: {
      approvalStatus: {
        changeHeading: (name, country) =>
          `Change approval status in ${country} for ${name}`,
        setHeading: (name, country) =>
          `Set approval status in ${country} for ${name}`,
        currentStatusLabel: 'Current status:',
        statusCertified: 'Certified',
        statusUncertified: 'Uncertified',
        statusAwaitingDecision: 'Awaiting decision',
        // Disclaimer shown for all statuses
        disclaimerText: (governmentName, entityType) =>
          `You must only change the ${entityType}'s approval status if instructed to do so by an appropriate representative of the ${governmentName} government.`,
        // Dynamic questions based on current status
        questionCertified: (country, entityType) =>
          `Do you want to change the approval status for this ${entityType} to uncertified in ${country}?`,
        questionUncertified: (country, entityType) =>
          `Do you want to change the approval status for this ${entityType} to certified in ${country}?`,
        questionAwaitingDecision: (country, entityType) =>
          `What is the ${entityType}'s new approval status in ${country}?`,
        // Radio options
        optionYes: 'Yes',
        optionNo: 'No',
        optionCertified: 'Certified',
        optionUncertified: 'Uncertified',
        optionCertifiedHint: '{country} has approved the {entityType}',
        optionUncertifiedHint: '{country} has rejected the {entityType}',
        // Buttons
        buttonConfirm: 'Confirm',
        buttonSubmit: 'Change status',
        buttonCancel: 'Cancel',
        // Success/Error messages
        successMessage: (country) =>
          `Certification status updated for ${country}`,
        errorTitle: 'Error',
        errorSummaryTitle: 'There is a problem',
        errorSelectOption: 'Please select an option',
        errorUpdatingStatus:
          'There was a problem updating the certification status',
        errorLoadingAppliance:
          'There was a problem loading the appliance details',
        errorLoadingFuel: 'There was a problem loading the fuel details',
        // Record details
        modelNameLabel: 'Model name:',
        applianceRecordsLink: 'Back to appliance record',
        fuelRecordsLink: 'Back to fuel record'
      }
    }
  }
}
