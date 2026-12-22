import {
  escapeHtml,
  formatBoolean,
  valueText
} from '../../common/helpers/summary-values.js'
import { sulphurContentContent } from '../../sulphur-content/content.js'
import { formatId } from '../../../config/nunjucks/filters/format-id.js'
import { fuelRecordContent } from '../content.js'
import { fuelDetailsContent } from './content.js'

const content = fuelDetailsContent.en
const { labels } = content

const row = (label, text) => ({
  key: { text: label },
  value: { text }
})

/**
 * Single name → plain text. Multiple names → bullet list (escaped, as it is rendered as HTML).
 */
export function buildNamesValue(names) {
  if (names.length === 1) return { text: names[0] }

  const items = names.map((name) => `<li>${escapeHtml(name)}</li>`).join('')
  return { html: `<ul class="govuk-list govuk-list--bullet">${items}</ul>` }
}

// Rows that only show when the backend returned a value (e.g. no additional names).
const optionalRow = (label, value, isPresent) =>
  isPresent ? [{ key: { text: label }, value }] : []

const formatSulphurContent = (value) =>
  value === null
    ? valueText(value)
    : `${value}${sulphurContentContent.en.suffix}`

// Fuel description, weight, composition, sulphur content and manufacturing process
// are shown for every fuel type, including legacy.
const buildDescriptionRows = (fuel) => [
  row(labels.fuelDescription, valueText(fuel.fuelDescription.appearance)),
  row(labels.fuelWeight, valueText(fuel.fuelDescription.weight)),
  row(labels.fuelComposition, valueText(fuel.fuelDescription.composition)),
  row(
    labels.sulphurContent,
    formatSulphurContent(fuel.fuelDescription.sulphurContent)
  ),
  row(labels.manufacturingProcess, valueText(fuel.manufacturingProcess))
]

// Fuel ID, name and additional names rows are shared by manufacturer and rebrander records.
const buildIdentityRows = (fuel, nameLabel, additionalNamesLabel) => [
  row(labels.fuelId, formatId(fuel.id)),
  row(nameLabel, valueText(fuel.name)),
  ...optionalRow(
    additionalNamesLabel,
    buildNamesValue(fuel.additionalBrandNames),
    fuel.additionalBrandNames.length > 0
  )
]

export const buildManufacturerRows = (fuel) => [
  ...buildIdentityRows(fuel, labels.brandName, labels.additionalBrandNames),
  ...buildDescriptionRows(fuel),
  row(
    labels.hasQualityControlSystem,
    formatBoolean(fuel.hasQualityControlSystem)
  )
]

export const buildRebranderRows = (fuel) => [
  ...buildIdentityRows(fuel, labels.rebrandName, labels.additionalRebrandNames),
  row(
    labels.originalFuelManufacturer,
    valueText(fuel.originalFuel.manufacturer)
  ),
  row(labels.originalFuelBrand, valueText(fuel.originalFuel.name)),
  ...optionalRow(
    labels.originalFuelChanges,
    { text: fuel.originalFuel.changes },
    fuel.originalFuel.changes !== null
  ),
  ...buildDescriptionRows(fuel)
]

// Legacy records have no manufacturer/rebrander distinction. Their ID is already
// formatted by the migration, so it is displayed like any other fuel ID.
export const buildLegacyRows = (fuel) => [
  row(labels.legacyFuelId, formatId(fuel.id)),
  row(labels.brandName, valueText(fuel.name)),
  ...buildDescriptionRows(fuel)
]

export const buildFuelDetailsRows = (fuel) => {
  if (fuel.isLegacyRecord) return buildLegacyRows(fuel)

  return fuel.supplierType === fuelRecordContent.en.supplierTypes.rebrand
    ? buildRebranderRows(fuel)
    : buildManufacturerRows(fuel)
}
