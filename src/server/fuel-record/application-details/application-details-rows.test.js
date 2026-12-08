import { describe, expect, test } from 'vitest'
import {
  buildSummaryRows,
  buildLegacySummaryRows
} from './application-details-rows.js'

const baseFuel = {
  id: 'FUEL-1',
  companyName: 'Andrew Coyle Coal Ltd',
  fullAddress: [
    '11 Carrakeel Drive',
    'Maydown',
    'Derry/Londonderry',
    'BT47 6UQ',
    'United Kingdom'
  ],
  companyContact: {
    name: 'John Doe',
    email: 'john.doe@acoyle.co.uk',
    alternativeEmail: 'hello@acoyle.co.uk',
    phone: '07722 334455'
  },
  responsiblePerson: {
    name: 'Fred Doe',
    email: 'fred.doe@acoyle.co.uk'
  },
  hasCustomerComplaintsSystem: true,
  fuelBagging: 'Bagged at source',
  supplierType: 'Manufacture'
}

const baseApplication = {
  id: 'app-uuid-123',
  submittedAt: '2025-01-01T00:00:00.000Z'
}

const valueFor = (rows, label) =>
  rows.find((row) => row.key.text === label)?.value

describe('#buildSummaryRows', () => {
  test('returns 12 rows', () => {
    expect(buildSummaryRows(baseFuel, baseApplication)).toHaveLength(12)
  })

  test('formats submittedAt as "d MMMM yyyy"', () => {
    const rows = buildSummaryRows(baseFuel, baseApplication)
    expect(valueFor(rows, 'Application date').text).toBe('1 January 2025')
  })

  test('shows "Not provided" when submittedAt is absent', () => {
    const rows = buildSummaryRows(baseFuel, {
      ...baseApplication,
      submittedAt: undefined
    })
    expect(valueFor(rows, 'Application date').text).toBe('Not provided')
  })

  test('renders company name', () => {
    const rows = buildSummaryRows(baseFuel, baseApplication)
    expect(valueFor(rows, 'Company name').text).toBe('Andrew Coyle Coal Ltd')
  })

  test('shows "Not provided" when companyName is absent', () => {
    const rows = buildSummaryRows(
      { ...baseFuel, companyName: undefined },
      baseApplication
    )
    expect(valueFor(rows, 'Company name').text).toBe('Not provided')
  })

  test('joins fullAddress lines with <br>', () => {
    const rows = buildSummaryRows(baseFuel, baseApplication)
    expect(valueFor(rows, 'Company address').html).toBe(
      '11 Carrakeel Drive<br>Maydown<br>Derry/Londonderry<br>BT47 6UQ<br>United Kingdom'
    )
  })

  test('renders empty string when fullAddress is absent', () => {
    const rows = buildSummaryRows(
      { ...baseFuel, fullAddress: undefined },
      baseApplication
    )
    expect(valueFor(rows, 'Company address').html).toBe('')
  })

  test('escapes HTML in address lines', () => {
    const rows = buildSummaryRows(
      {
        ...baseFuel,
        fullAddress: ['Smith & Sons', '<script>alert(1)</script>']
      },
      baseApplication
    )
    expect(valueFor(rows, 'Company address').html).toBe(
      'Smith &amp; Sons<br>&lt;script&gt;alert(1)&lt;/script&gt;'
    )
  })

  test('renders main contact fields', () => {
    const rows = buildSummaryRows(baseFuel, baseApplication)
    expect(valueFor(rows, 'Main contact name').text).toBe('John Doe')
    expect(valueFor(rows, 'Main contact email').text).toBe(
      'john.doe@acoyle.co.uk'
    )
    expect(valueFor(rows, 'Main contact alternative email').text).toBe(
      'hello@acoyle.co.uk'
    )
    expect(valueFor(rows, 'Main contact telephone number').text).toBe(
      '07722 334455'
    )
  })

  test('shows "Not provided" for all contact fields when companyContact is absent', () => {
    const rows = buildSummaryRows(
      { ...baseFuel, companyContact: undefined },
      baseApplication
    )
    expect(valueFor(rows, 'Main contact name').text).toBe('Not provided')
    expect(valueFor(rows, 'Main contact email').text).toBe('Not provided')
    expect(valueFor(rows, 'Main contact alternative email').text).toBe(
      'Not provided'
    )
    expect(valueFor(rows, 'Main contact telephone number').text).toBe(
      'Not provided'
    )
  })

  test('renders responsible person fields', () => {
    const rows = buildSummaryRows(baseFuel, baseApplication)
    expect(valueFor(rows, 'Responsible person').text).toBe('Fred Doe')
    expect(valueFor(rows, 'Responsible person email').text).toBe(
      'fred.doe@acoyle.co.uk'
    )
  })

  test('shows "Not provided" for responsible person when absent', () => {
    const rows = buildSummaryRows(
      { ...baseFuel, responsiblePerson: undefined },
      baseApplication
    )
    expect(valueFor(rows, 'Responsible person').text).toBe('Not provided')
    expect(valueFor(rows, 'Responsible person email').text).toBe('Not provided')
  })

  test.each([
    [true, 'Yes'],
    [false, 'No'],
    [undefined, 'Not provided']
  ])('renders hasCustomerComplaintsSystem=%s as "%s"', (value, expected) => {
    const rows = buildSummaryRows(
      { ...baseFuel, hasCustomerComplaintsSystem: value },
      baseApplication
    )
    expect(valueFor(rows, 'Customer complaints system in place?').text).toBe(
      expected
    )
  })

  test('renders fuelBagging as "How do they sell the fuel?"', () => {
    const rows = buildSummaryRows(baseFuel, baseApplication)
    expect(valueFor(rows, 'How do they sell the fuel?').text).toBe(
      'Bagged at source'
    )
  })

  test('shows "Not provided" when fuelBagging is absent', () => {
    const rows = buildSummaryRows(
      { ...baseFuel, fuelBagging: undefined },
      baseApplication
    )
    expect(valueFor(rows, 'How do they sell the fuel?').text).toBe(
      'Not provided'
    )
  })

  test.each([
    ['Manufacture', 'Manufacturer'],
    ['Rebrand', 'Reseller'],
    [undefined, 'Not provided']
  ])('maps supplierType "%s" to "%s"', (supplierType, expected) => {
    const rows = buildSummaryRows(
      { ...baseFuel, supplierType },
      baseApplication
    )
    expect(valueFor(rows, 'Manufacturer or reseller?').text).toBe(expected)
  })
})

describe('#buildLegacySummaryRows', () => {
  const baseLegacyFuel = {
    id: 'FUEL-1',
    companyName: 'Andrew Coyle Coal Ltd',
    fullAddress: ['11 Carrakeel Drive', 'Maydown', 'BT47 6UQ'],
    legacy: {
      applicationId: 'CAA-EA-00001720',
      linkedApplicationIds: ['CAA-EA-00000850']
    }
  }

  test('returns 3 rows when linked IDs and address are present', () => {
    expect(buildLegacySummaryRows(baseLegacyFuel)).toHaveLength(3)
  })

  test('renders linked legacy applications as plain text for a single ID', () => {
    const rows = buildLegacySummaryRows(baseLegacyFuel)
    expect(valueFor(rows, 'Linked legacy applications').text).toBe(
      'CAA-EA-00000850'
    )
  })

  test('renders multiple linked IDs comma-separated with "and" before the last', () => {
    const rows = buildLegacySummaryRows({
      ...baseLegacyFuel,
      legacy: {
        linkedApplicationIds: ['CAA-EA-00000850', 'CAA-EA-00000851']
      }
    })
    expect(valueFor(rows, 'Linked legacy applications').text).toBe(
      'CAA-EA-00000850 and CAA-EA-00000851'
    )
  })

  test('renders three IDs with commas and "and"', () => {
    const rows = buildLegacySummaryRows({
      ...baseLegacyFuel,
      legacy: {
        linkedApplicationIds: [
          'CAA-EA-00000850',
          'CAA-EA-00000851',
          'CAA-EA-00000852'
        ]
      }
    })
    expect(valueFor(rows, 'Linked legacy applications').text).toBe(
      'CAA-EA-00000850, CAA-EA-00000851 and CAA-EA-00000852'
    )
  })

  test('omits linked legacy applications row when linkedApplicationIds is empty', () => {
    const rows = buildLegacySummaryRows({
      ...baseLegacyFuel,
      legacy: { applicationId: 'CAA-EA-00001720', linkedApplicationIds: [] }
    })
    expect(valueFor(rows, 'Linked legacy applications')).toBeUndefined()
    expect(rows).toHaveLength(2)
  })

  test('renders separate Company name and Company address rows when address is present', () => {
    const rows = buildLegacySummaryRows(baseLegacyFuel)
    expect(valueFor(rows, 'Company name').text).toBe('Andrew Coyle Coal Ltd')
    expect(valueFor(rows, 'Company address').html).toBe(
      '11 Carrakeel Drive<br>Maydown<br>BT47 6UQ'
    )
  })

  test('renders single Company row when fullAddress is absent', () => {
    const rows = buildLegacySummaryRows({
      ...baseLegacyFuel,
      fullAddress: undefined
    })
    expect(valueFor(rows, 'Company').text).toBe('Andrew Coyle Coal Ltd')
    expect(valueFor(rows, 'Company name')).toBeUndefined()
    expect(valueFor(rows, 'Company address')).toBeUndefined()
  })

  test('renders single Company row when fullAddress is an empty array', () => {
    const rows = buildLegacySummaryRows({
      ...baseLegacyFuel,
      fullAddress: []
    })
    expect(valueFor(rows, 'Company').text).toBe('Andrew Coyle Coal Ltd')
    expect(valueFor(rows, 'Company address')).toBeUndefined()
  })
})
