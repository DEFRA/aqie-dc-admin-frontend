import { describe, expect, test } from 'vitest'
import { buildFuelDetailsRows, buildNamesValue } from './fuel-details-rows.js'

const fuelDescription = {
  appearance: 'Unmarked pillow briquettes',
  weight: '95 to 110 grams',
  composition: 'Anthracite blend',
  sulphurContent: 2
}

const baseFuel = {
  id: '7756-0307',
  name: 'Cosytherm Briquettes',
  isLegacyRecord: false,
  supplierType: 'Manufacture',
  additionalBrandNames: [],
  originalFuel: {
    manufacturer: null,
    name: null,
    isChangedOrMixed: null,
    changes: null
  },
  fuelDescription,
  manufacturingProcess: 'Cold cure',
  hasQualityControlSystem: true,
  legacy: { applicationId: null, fuelId: null, comments: [] }
}

const labelsOf = (rows) => rows.map((r) => r.key.text)
const valueFor = (rows, label) => rows.find((r) => r.key.text === label).value

describe('buildFuelDetailsRows', () => {
  describe('manufacturer', () => {
    test('shows all manufacturer rows and hides additional brand names when none', () => {
      const rows = buildFuelDetailsRows(baseFuel)

      expect(labelsOf(rows)).toEqual([
        'Fuel ID',
        'Brand name',
        'Fuel description',
        'Fuel weight',
        'Fuel composition',
        'Sulphur content',
        'Manufacturing process',
        'Monitored quality control system'
      ])
      expect(valueFor(rows, 'Fuel ID')).toEqual({ text: '0307' })
      expect(valueFor(rows, 'Sulphur content')).toEqual({
        text: '2% of total dry ash-free weight'
      })
      expect(valueFor(rows, 'Monitored quality control system')).toEqual({
        text: 'Yes'
      })
    })

    test('shows a single additional brand name as plain text', () => {
      const rows = buildFuelDetailsRows({
        ...baseFuel,
        additionalBrandNames: ['Cosytherm fuel']
      })

      expect(valueFor(rows, 'Additional brand names')).toEqual({
        text: 'Cosytherm fuel'
      })
    })

    test('shows several additional brand names as an escaped bullet list', () => {
      expect(buildNamesValue(['One', '<b>Two</b>'])).toEqual({
        html: '<ul class="govuk-list govuk-list--bullet"><li>One</li><li>&lt;b&gt;Two&lt;/b&gt;</li></ul>'
      })
    })
  })

  describe('rebrander', () => {
    const rebrander = {
      ...baseFuel,
      supplierType: 'Rebrand',
      hasQualityControlSystem: null,
      originalFuel: {
        manufacturer: 'Fuels LTD',
        name: 'FireFuel',
        isChangedOrMixed: true,
        changes: 'Turned into hearts'
      }
    }

    test('shows rebrander rows without quality control and with change details', () => {
      const rows = buildFuelDetailsRows(rebrander)

      expect(labelsOf(rows)).toEqual([
        'Fuel ID',
        'Rebranded name',
        'Original fuel manufacturer',
        'Original fuel brand',
        'Details of change to original fuel',
        'Fuel description',
        'Fuel weight',
        'Fuel composition',
        'Sulphur content',
        'Manufacturing process'
      ])
      expect(valueFor(rows, 'Details of change to original fuel')).toEqual({
        text: 'Turned into hearts'
      })
    })

    test('hides change details and shows additional rebrand names when given', () => {
      const rows = buildFuelDetailsRows({
        ...rebrander,
        additionalBrandNames: ['A', 'B'],
        originalFuel: { ...rebrander.originalFuel, changes: null }
      })

      expect(labelsOf(rows)).not.toContain('Details of change to original fuel')
      expect(labelsOf(rows)).toContain('Additional rebrand names')
    })
  })

  describe('legacy', () => {
    const legacy = {
      ...baseFuel,
      isLegacyRecord: true,
      supplierType: null,
      legacy: { applicationId: null, fuelId: 28, comments: [] }
    }

    test('shows legacy rows with the fuel id padded to four digits', () => {
      const rows = buildFuelDetailsRows(legacy)

      expect(labelsOf(rows)).toEqual([
        'Legacy fuel ID',
        'Brand name',
        'Fuel description',
        'Fuel weight',
        'Fuel composition',
        'Sulphur content',
        'Manufacturing process'
      ])
      expect(valueFor(rows, 'Legacy fuel ID')).toEqual({ text: '0028' })
    })

    test('shows Not provided for null data', () => {
      const rows = buildFuelDetailsRows({
        ...legacy,
        name: '',
        manufacturingProcess: null,
        legacy: { applicationId: null, fuelId: null, comments: [] },
        fuelDescription: {
          appearance: null,
          weight: null,
          composition: null,
          sulphurContent: null
        }
      })

      rows.forEach((r) => expect(r.value).toEqual({ text: 'Not provided' }))
    })
  })
})
