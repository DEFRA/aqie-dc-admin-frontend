import { fuelRecordContent } from './content.js'
import { formatDate } from '../../config/nunjucks/filters/format-date.js'
import { config } from '../../config/config.js'

const content = fuelRecordContent.en
const DATE_FORMAT = 'd MMMM yyyy'

export const buildRecordHref = (fuelId) =>
  `/fuel-record/${encodeURIComponent(fuelId)}`

// Routes use kebab-case (northern-ireland); the data keys are camelCase.
const toCountrySlug = (countryKey) =>
  countryKey.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

// Guards rendering against values outside the backend contract, as appliance-record does:
// unknown fuel status -> pending, unknown certification status -> uncertified tag.
export const normalizeFuelStatus = (status) =>
  content.fuelStatus[status] ? status : content.statusValues.pending

export const getCertificationStatusDisplay = (status) =>
  content.certificationStatus[status] ?? content.certificationStatus.uncertified

// Backend contract guarantees all 4 countries with status + firstCertifiedAt.
export const buildCertificationTableRows = (fuelId, certifications) =>
  Object.entries(content.countries).map(([countryKey, country]) => {
    const { status, firstCertifiedAt } = certifications[countryKey]
    const tag = getCertificationStatusDisplay(status)
    const changeUrl = `${buildRecordHref(fuelId)}/approval-status-${toCountrySlug(countryKey)}`

    return [
      { text: country },
      {
        html: `<strong class="govuk-tag ${tag.tagClass}">${tag.label}</strong>`
      },
      {
        text: firstCertifiedAt
          ? formatDate(firstCertifiedAt, DATE_FORMAT)
          : content.notCertifiedText
      },
      {
        html: `<a href="${changeUrl}" class="govuk-link">${content.changeText}<span class="govuk-visually-hidden">${content.changeHiddenText(country)}</span></a>`
      }
    ]
  })

const toDetailsRow = ({ label, href, hiddenText }) => ({
  key: { text: label },
  actions: {
    items: [
      {
        href,
        text: content.actionText,
        visuallyHiddenText: hiddenText ?? label.toLowerCase()
      }
    ]
  }
})

const itemsFor = (fuel) =>
  fuel.isLegacyRecord ? content.legacyDetailsItems : content.detailsItems

const fuelDetailsLink = (fuel) => ({
  label: itemsFor(fuel).fuelDetails,
  href: `${buildRecordHref(fuel.id)}/fuel-details`
})

const testResultsLink = (fuel) => ({
  label: content.detailsItems.testResults,
  href: `${buildRecordHref(fuel.id)}/test-results`
})

const legacyCommentsLink = (fuel) => ({
  label: content.legacyDetailsItems.legacyComments,
  href: `${buildRecordHref(fuel.id)}/legacy-comments`
})

// Legacy records never went through the new application process, so (as for appliances)
// they show the legacy application id, without the supplier type.
const applicationDetailsLink = (fuel, showSupplierType = false) => ({
  label: fuel.isLegacyRecord
    ? content.formatApplicationDetailsLabel(fuel.legacy?.applicationId)
    : content.formatApplicationDetailsLabel(
        fuel.applicationId,
        showSupplierType ? fuel.supplierType : undefined
      ),
  href: `${buildRecordHref(fuel.id)}/application-details`,
  hiddenText: 'application details'
})

const actionHistoryLink = (fuel) => ({
  label: itemsFor(fuel).actionHistory,
  href: `${buildRecordHref(fuel.id)}/action-history`
})

// Rows share one order: fuel details, an optional extra link, application details and
// (except for rejected records, which also show the supplier type) action history.
const buildDetailLinks = (fuel, extraLinks, includeActionHistory = true) => [
  fuelDetailsLink(fuel),
  ...extraLinks,
  applicationDetailsLink(fuel, !includeActionHistory),
  ...(includeActionHistory ? [actionHistoryLink(fuel)] : [])
]

// Legacy records have no test results; legacy comments are shown only when there are some.
export const buildLegacyDetailsRows = (fuel) =>
  buildDetailLinks(
    fuel,
    fuel.legacy?.comments?.length > 0 ? [legacyCommentsLink(fuel)] : []
  ).map(toDetailsRow)

export const buildNonLegacyDetailsRows = (fuel) => {
  const isManufacturer = fuel.supplierType === content.supplierTypes.manufacture

  return buildDetailLinks(
    fuel,
    isManufacturer ? [testResultsLink(fuel)] : []
  ).map(toDetailsRow)
}

export const buildDetailsRows = (fuel) =>
  fuel.isLegacyRecord
    ? buildLegacyDetailsRows(fuel)
    : buildNonLegacyDetailsRows(fuel)

// Rejected (non-legacy) records: rejection details then the original application's
// details. The backend reports whether test results were entered (hasTestResults).
export const buildRejectedDetailsRows = (fuel) => [
  {
    key: { text: content.rejected.dateRejected },
    value: {
      text: formatDate(fuel.technicalReview.reviewedAt, DATE_FORMAT)
    }
  },
  {
    key: { text: content.rejected.rejectedBy },
    value: { text: fuel.technicalReview.reviewedBy.name }
  },
  ...buildDetailLinks(
    fuel,
    fuel.hasTestResults ? [testResultsLink(fuel)] : [],
    false
  ).map(toDetailsRow)
]

export const buildPublicListing = (fuel) => {
  const showLink = fuel.status === content.statusValues.live
  return {
    showLink,
    url: showLink
      ? `${config
          .get('publicFrontend.url')
          .replace(/\/$/, '')}/details/fuels/${encodeURIComponent(fuel.id)}/en`
      : null,
    linkText: content.viewPublicListingText
  }
}

// AC4/AC5: hide when visible, make live when hidden - only if toggling is allowed.
export const buildActions = (fuel) => {
  if (!fuel.canTogglePublicVisibility) {
    return { buttons: [] }
  }

  const href = `${buildRecordHref(fuel.id)}/change-display-status`
  const button = fuel.isVisibleToPublic
    ? {
        text: content.hideFromPublicText,
        classes: 'govuk-button govuk-button--secondary'
      }
    : { text: content.makePublicText, classes: 'govuk-button' }

  return { buttons: [{ ...button, href }] }
}

// Same shape as appliance-record's buildSubPageBreadcrumbs so fuel sub-pages can reuse it.
export const buildSubPageBreadcrumbs = (name, returnHref) => ({
  breadcrumbs: [
    { text: content.nav.home, href: content.nav.homeHref },
    { text: content.nav.fuelRecords, href: content.nav.fuelRecordsHref },
    { text: name, href: returnHref }
  ],
  returnToRecord: content.nav.returnToRecord
})

export const buildFuelRecordViewModel = (data) => {
  const fuel = {
    ...data,
    name: data.name || content.defaultName,
    status: normalizeFuelStatus(data.status)
  }
  const isRejected = fuel.status === content.statusValues.rejected
  const { breadcrumbs } = buildSubPageBreadcrumbs(
    fuel.name,
    buildRecordHref(fuel.id)
  )

  return {
    pageTitle: content.pageTitle(fuel.name),
    fuel,
    statusDisplay: content.fuelStatus[fuel.status],
    publicListingTitle: content.publicListingTitle,
    opensInNewTabText: content.opensInNewTabText,
    certificationStatusTitle: content.certificationStatusTitle,
    detailsTitle: content.detailsTitle,
    tableHeaders: content.tableHeaders,
    certificationTableRows: buildCertificationTableRows(
      fuel.id,
      fuel.certifications
    ),
    publicListing: buildPublicListing(fuel),
    isRejected,
    detailsRows: isRejected
      ? buildRejectedDetailsRows(fuel)
      : buildDetailsRows(fuel),
    actions: buildActions(fuel),
    breadcrumbs,
    backLink: { text: content.backLinkText, href: content.nav.fuelRecordsHref },
    returnLinkUrl: content.nav.fuelRecordsHref,
    returnLinkText: content.returnLink
  }
}
