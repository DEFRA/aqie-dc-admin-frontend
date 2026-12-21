import { formatDate } from '../../../config/nunjucks/filters/format-date.js'
import { fuelApplicationDetailsContent } from './content.js'

const content = fuelApplicationDetailsContent.en

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/**
 * Builds the govukSummaryList value for linked legacy application IDs.
 * Single ID → plain text.
 * Multiple IDs → comma-separated with "and" before the last item.
 * e.g. "CAA-1, CAA-2 and CAA-3"
 */
function buildLinkedApplicationsValue(linkedApplicationIds) {
  const ids = Array.isArray(linkedApplicationIds)
    ? linkedApplicationIds
    : [linkedApplicationIds]

  if (ids.length === 1) return { text: ids[0] }

  const allButLast = ids.slice(0, -1).join(', ')
  return { text: `${allButLast} and ${ids[ids.length - 1]}` }
}

/**
 * Backend contract: /fuels/{id} returns fullAddress as an array of
 * address line strings. Each line is escaped then joined with <br>.
 */
function buildAddressHtml(addressLines) {
  return (addressLines ?? []).map(escapeHtml).join('<br>')
}

function formatBoolean(value) {
  if (value === true) return content.boolean.yes
  if (value === false) return content.boolean.no
  return content.notProvided
}

/**
 * Legacy records have no document in /applications.
 * Everything shown comes from the fuel record itself.
 */
export function buildLegacySummaryRows(fuel) {
  const rows = []

  const linkedApplicationIds = fuel.legacy?.linkedApplicationIds
  if (linkedApplicationIds?.length) {
    rows.push({
      key: { text: content.labels.linkedLegacyApplications },
      value: buildLinkedApplicationsValue(linkedApplicationIds)
    })
  }

  if (fuel.fullAddress?.length) {
    rows.push(
      {
        key: { text: content.labels.companyName },
        value: { text: fuel.companyName }
      },
      {
        key: { text: content.labels.companyAddress },
        value: { html: buildAddressHtml(fuel.fullAddress) }
      }
    )
  } else {
    rows.push({
      key: { text: content.labels.company },
      value: { text: fuel.companyName }
    })
  }

  return rows
}

/**
 * Non-legacy records: application date comes from the application document;
 * all other fields (company, contact, fuel-specific) live on the fuel record,
 * mirroring the appliance-record pattern where entity data is on the record
 * itself rather than the application document.
 */
export function buildSummaryRows(fuel, application) {
  return [
    {
      key: { text: content.labels.applicationDate },
      value: {
        text: application.submittedAt
          ? formatDate(application.submittedAt, 'd MMMM yyyy')
          : content.notProvided
      }
    },
    {
      key: { text: content.labels.companyName },
      value: { text: fuel.companyName ?? content.notProvided }
    },
    {
      key: { text: content.labels.companyAddress },
      value: { html: buildAddressHtml(fuel.fullAddress) }
    },
    {
      key: { text: content.labels.mainContactName },
      value: { text: fuel.companyContact?.name ?? content.notProvided }
    },
    {
      key: { text: content.labels.mainContactEmail },
      value: { text: fuel.companyContact?.email ?? content.notProvided }
    },
    {
      key: { text: content.labels.mainContactAlternativeEmail },
      value: {
        text: fuel.companyContact?.alternativeEmail ?? content.notProvided
      }
    },
    {
      key: { text: content.labels.mainContactPhone },
      value: { text: fuel.companyContact?.phone ?? content.notProvided }
    },
    {
      key: { text: content.labels.responsiblePerson },
      value: { text: fuel.responsiblePerson?.name ?? content.notProvided }
    },
    {
      key: { text: content.labels.responsiblePersonEmail },
      value: { text: fuel.responsiblePerson?.email ?? content.notProvided }
    },
    {
      key: { text: content.labels.customerComplaints },
      value: { text: formatBoolean(fuel.hasCustomerComplaintsSystem) }
    },
    {
      key: { text: content.labels.fuelSalesMethod },
      value: { text: fuel.fuelBagging ?? content.notProvided }
    },
    {
      key: { text: content.labels.manufacturerOrReseller },
      value: {
        text: content.supplierTypes[fuel.supplierType] ?? content.notProvided
      }
    }
  ]
}
