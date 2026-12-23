import { appliancesApplicationContent } from './content.js'
import { applianceApplicationsContent } from '../appliance-applications/content.js'

const content = appliancesApplicationContent.en

export function formatAddress(application) {
  return Array.isArray(application?.fullAddress) ? application.fullAddress : []
}

export function toApplianceRows(linkedItems, applicationId) {
  return (linkedItems ?? []).map((appliance) => {
    const status = appliance.technicalReview?.status ?? 'new'
    const tag = content.statusTags[status] ?? content.statusTags.new

    return {
      modelName: appliance.modelName,
      id: appliance.id,
      tag,
      actionHref: `/review-appliance-application/${encodeURIComponent(applicationId)}/review-appliance/${encodeURIComponent(appliance.id)}`,
      actionText: tag.text
    }
  })
}

export function buildApplianceApplicationViewModel(application, applicationId) {
  return {
    pageTitle: content.heading,
    heading: content.heading,
    content,
    applicationId,
    application,
    appliances: toApplianceRows(application?.linkedItems, applicationId),
    companyAddress: formatAddress(application),
    finishReviewLink: content.finishReviewLink(applicationId),
    breadcrumbs: [
      { text: content.navigation.home, href: '/manage-certification' },
      {
        text: applianceApplicationsContent.en.heading,
        href: '/appliance-applications'
      },
      { text: content.heading }
    ]
  }
}
