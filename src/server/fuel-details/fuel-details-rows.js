import { fuelDetailsContent } from './content.js'
import {
  FUEL_DESCRIPTION_FIELDS,
  getFuelDescriptionFieldHref
} from '../common/helpers/fuel-description-fields.js'

const content = fuelDetailsContent.en

function buildBooleanValue(value) {
  if (typeof value === 'boolean') {
    return value ? content.boolean.yes : content.boolean.no
  }

  return content.notProvided
}

function buildAdditionalBrandNamesValue(additionalBrandNames) {
  if (typeof additionalBrandNames === 'string') {
    return additionalBrandNames.trim()
      ? content.boolean.yes
      : content.boolean.no
  }

  if (Array.isArray(additionalBrandNames) && additionalBrandNames.length > 0) {
    return content.boolean.yes
  }

  return content.boolean.no
}

function formatAdditionalBrandNamesValue(additionalBrandNames) {
  if (Array.isArray(additionalBrandNames)) {
    return additionalBrandNames.join(', ')
  }

  return additionalBrandNames ?? ''
}

function changeAction(href, visuallyHiddenText) {
  return {
    actions: {
      items: [
        {
          href,
          text: content.actions.change,
          visuallyHiddenText
        }
      ]
    }
  }
}

export function buildManufacturerFuelDetailsRows(fuel, fuelId) {
  const labels = content.manufacturerLabels
  const encoded = encodeURIComponent(fuelId)
  const hasAdditionalNames =
    (typeof fuel.additionalBrandNames === 'string' &&
      fuel.additionalBrandNames.trim().length > 0) ||
    (Array.isArray(fuel.additionalBrandNames) &&
      fuel.additionalBrandNames.length > 0)

  const rows = [
    {
      key: { text: labels.brandName },
      value: { text: fuel.name ?? content.notProvided },
      ...changeAction(
        `/review-fuel/${encoded}/brand-name`,
        content.hiddenLabels.brandName
      )
    },
    {
      key: { text: labels.additionalBrandNamesQuestion },
      value: {
        text: buildAdditionalBrandNamesValue(fuel.additionalBrandNames)
      },
      ...changeAction(
        `/review-fuel/${encoded}/additional-brand-names`,
        content.hiddenLabels.manufacturerAdditionalBrandNamesQuestion
      )
    }
  ]

  if (hasAdditionalNames) {
    rows.push({
      key: { text: labels.additionalBrandNames },
      value: {
        text: formatAdditionalBrandNamesValue(fuel.additionalBrandNames)
      },
      ...changeAction(
        `/review-fuel/${encoded}/additional-brand-names`,
        content.hiddenLabels.manufacturerAdditionalBrandNames
      )
    })
  }

  rows.push(
    ...FUEL_DESCRIPTION_FIELDS.map((field) => ({
      key: { text: labels[field.labelKey] },
      value: { text: field.getValue(fuel) ?? content.notProvided },
      ...changeAction(
        getFuelDescriptionFieldHref(field, fuelId),
        labels[field.labelKey].toLowerCase()
      )
    })),
    {
      key: { text: labels.hasQualityControlSystem },
      value: { text: buildBooleanValue(fuel.hasQualityControlSystem) },
      ...changeAction(
        `/review-fuel/${encoded}/quality-control`,
        content.hiddenLabels.hasQualityControlSystem
      )
    }
  )

  return rows
}

export function buildRebranderFuelDetailsRows(fuel, fuelId) {
  const labels = content.rebranderLabels
  const encoded = encodeURIComponent(fuelId)
  const hasAdditionalNames =
    (typeof fuel.additionalBrandNames === 'string' &&
      fuel.additionalBrandNames.trim().length > 0) ||
    (Array.isArray(fuel.additionalBrandNames) &&
      fuel.additionalBrandNames.length > 0)

  const rows = [
    {
      key: { text: labels.brandName },
      value: { text: fuel.name ?? content.notProvided },
      ...changeAction(
        `/review-fuel/${encoded}/rebrand-name`,
        content.hiddenLabels.brandName
      )
    },
    {
      key: { text: labels.additionalBrandNamesQuestion },
      value: {
        text: buildAdditionalBrandNamesValue(fuel.additionalBrandNames)
      },
      ...changeAction(
        `/review-fuel/${encoded}/additional-rebrand-names`,
        content.hiddenLabels.rebrandAdditionalBrandNamesQuestion
      )
    }
  ]

  if (hasAdditionalNames) {
    rows.push({
      key: { text: labels.additionalBrandNames },
      value: {
        text: formatAdditionalBrandNamesValue(fuel.additionalBrandNames)
      },
      ...changeAction(
        `/review-fuel/${encoded}/additional-rebrand-names`,
        content.hiddenLabels.rebrandAdditionalBrandNames
      )
    })
  }

  rows.push(
    {
      key: { text: labels.originalFuelManufacturer },
      value: {
        text: fuel.originalFuel?.manufacturer ?? content.notProvided
      },
      ...changeAction(
        `/review-fuel/${encoded}/original-manufacturer`,
        content.hiddenLabels.originalFuelManufacturer
      )
    },
    {
      key: { text: labels.originalFuelName },
      value: { text: fuel.originalFuel?.name ?? content.notProvided },
      ...changeAction(
        `/review-fuel/${encoded}/original-brand`,
        content.hiddenLabels.originalFuelName
      )
    },
    {
      key: { text: labels.isChangedOrMixed },
      value: { text: buildBooleanValue(fuel.originalFuel?.isChangedOrMixed) },
      ...changeAction(
        `/review-fuel/${encoded}/fuel-changes`,
        content.hiddenLabels.isChangedOrMixed
      )
    }
  )

  if (fuel.originalFuel?.isChangedOrMixed === true) {
    rows.push({
      key: { text: labels.changes },
      value: { text: fuel.originalFuel?.changes ?? content.notProvided },
      ...changeAction(
        `/review-fuel/${encoded}/fuel-changes`,
        content.hiddenLabels.changes
      )
    })
  }

  return rows
}
