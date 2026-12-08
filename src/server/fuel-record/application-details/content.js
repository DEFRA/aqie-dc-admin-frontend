import { formatApplicationId } from '../../../config/nunjucks/filters/format-application-id.js'

export const fuelApplicationDetailsContent = {
  en: {
    labels: {
      applicationDate: 'Application date',
      companyName: 'Company name',
      companyAddress: 'Company address',
      mainContactName: 'Main contact name',
      mainContactEmail: 'Main contact email',
      mainContactAlternativeEmail: 'Main contact alternative email',
      mainContactPhone: 'Main contact telephone number',
      responsiblePerson: 'Responsible person',
      responsiblePersonEmail: 'Responsible person email',
      customerComplaints: 'Customer complaints system in place?',
      fuelSalesMethod: 'How do they sell the fuel?',
      manufacturerOrReseller: 'Manufacturer or reseller?',
      linkedLegacyApplications: 'Linked legacy applications',
      company: 'Company'
    },

    boolean: {
      yes: 'Yes',
      no: 'No'
    },

    supplierTypes: {
      Manufacture: 'Manufacturer',
      Rebrand: 'Reseller'
    },

    notProvided: 'Not provided',

    formatTitle: (applicationId) =>
      applicationId
        ? `Application ${formatApplicationId(applicationId)} details`
        : 'Application details',

    errors: {
      generic: 'Sorry, there is a problem with the service'
    }
  }
}
