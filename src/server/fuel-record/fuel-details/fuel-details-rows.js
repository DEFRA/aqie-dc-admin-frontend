import {
  formatBoolean,
  valueText
} from '../../appliance-details/appliance-summary-builder.js'
import { sulphurContentContent } from '../../sulphur-content/content.js'
import { formatId } from '../../../config/nunjucks/filters/format-id.js'
import { escapeHtml } from '../application-details/application-details-rows.js'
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

export const buildManufacturerRows = (fuel) => [
  row(labels.fuelId, formatId(fuel.id)),
  row(labels.brandName, valueText(fuel.name)),
  ...optionalRow(
    labels.additionalBrandNames,
    buildNamesValue(fuel.additionalBrandNames),
    fuel.additionalBrandNames.length > 0
  ),
  ...buildDescriptionRows(fuel),
  row(
    labels.hasQualityControlSystem,
    formatBoolean(fuel.hasQualityControlSystem)
  )
]

export const buildRebranderRows = (fuel) => [
  row(labels.fuelId, formatId(fuel.id)),
  row(labels.rebrandName, valueText(fuel.name)),
  ...optionalRow(
    labels.additionalRebrandNames,
    buildNamesValue(fuel.additionalBrandNames),
    fuel.additionalBrandNames.length > 0
  ),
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

// Legacy records have no manufacturer/rebrander distinction.
export const buildLegacyRows = (fuel) => [
  row(
    labels.legacyFuelId,
    fuel.legacy.fuelId === null
      ? valueText(null)
      : String(fuel.legacy.fuelId).padStart(content.legacyFuelIdLength, '0')
  ),
  row(labels.brandName, valueText(fuel.name)),
  ...buildDescriptionRows(fuel)
]

export const buildFuelDetailsRows = (fuel) => {
  if (fuel.isLegacyRecord) return buildLegacyRows(fuel)

  return fuel.supplierType === fuelRecordContent.en.supplierTypes.rebrand
    ? buildRebranderRows(fuel)
    : buildManufacturerRows(fuel)
}
