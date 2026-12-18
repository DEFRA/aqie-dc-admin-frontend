import { describe, expect, test } from 'vitest'
import {
  buildLegacyDetailsRows,
  buildRejectedDetailsRows,
  buildActions,
  buildCertificationTableRows,
  buildDetailsRows,
  buildPublicListing,
  buildFuelRecordViewModel,
  buildSubPageBreadcrumbs,
  normalizeFuelStatus
} from './fuel-record-helpers.js'

const certifications = {
  england: { status: 'certified', firstCertifiedAt: '2025-05-10' },
  scotland: { status: 'uncertified', firstCertifiedAt: null },
  wales: { status: 'awaiting_decision', firstCertifiedAt: null },
  northernIreland: { status: 'certified', firstCertifiedAt: '2025-05-15' }
}

describe('#fuel-record-helpers', () => {
  test('builds the public fuel listing URL only for live fuels', () => {
    expect(buildPublicListing({ id: 'F-1', status: 'live' })).toEqual({
      showLink: true,
      url: 'http://localhost:3000/details/fuels/F-1/en',
      linkText: 'View public listing'
    })

    expect(buildPublicListing({ id: 'F-1', status: 'hidden' })).toEqual({
      showLink: false,
      url: null,
      linkText: 'View public listing'
    })
  })

  test('builds certification rows with first certified date and accessible change links', () => {
    const rows = buildCertificationTableRows('F-1', certifications)

    expect(rows).toHaveLength(4)
    expect(rows[0][2]).toEqual({ text: '10 May 2025' })
    expect(rows[1][1].html).toContain('govuk-tag--grey')
    expect(rows[1][2]).toEqual({ text: 'Not certified' })
    expect(rows[2][1].html).toContain('Awaiting decision')
    expect(rows[3][3].html).toBe(
      '<a href="/fuel-record/F-1/approval-status-northern-ireland" class="govuk-link">Change<span class="govuk-visually-hidden"> certification status for Northern Ireland</span></a>'
    )
  })

  test('includes test results only for non-legacy Manufacture fuels', () => {
    const manufacture = buildDetailsRows({
      id: 'F-1',
      supplierType: 'Manufacture',
      applicationId: '7756-0307'
    })
    const rebrand = buildDetailsRows({
      id: 'F-1',
      supplierType: 'Rebrand',
      applicationId: '7756-0304'
    })

    expect(manufacture.map((row) => row.key.text)).toEqual([
      'Fuel details',
      'Test results',
      'Application 0307 details',
      'Action history'
    ])
    expect(rebrand.map((row) => row.key.text)).toEqual([
      'Fuel details',
      'Application 0304 details',
      'Action history'
    ])
    expect(manufacture[0].actions.items[0]).toEqual({
      href: '/fuel-record/F-1/fuel-details',
      text: 'View',
      visuallyHiddenText: 'fuel details'
    })
    expect(manufacture[2].actions.items[0].visuallyHiddenText).toBe(
      'application details'
    )
  })

  test('uses legacy.applicationId for the label on legacy fuel records', () => {
    const rows = buildDetailsRows({
      id: 'F-1',
      isLegacyRecord: true,
      legacy: { applicationId: 'CAA-EA-00001720' }
    })

    expect(rows.map((row) => row.key.text)).toEqual([
      'Fuel details',
      'Application CAA-EA-00001720 details',
      'Action history'
    ])
  })

  test('shows "Application details" label when legacy record has no applicationId', () => {
    const rows = buildDetailsRows({
      id: 'F-1',
      isLegacyRecord: true,
      legacy: {}
    })

    expect(rows.find((r) => r.key.text === 'Application details')).toBeDefined()
  })

  test('omits test results for legacy Manufacture fuels', () => {
    const rows = buildDetailsRows({
      id: 'F-1',
      isLegacyRecord: true,
      supplierType: 'Manufacture',
      legacy: { applicationId: 'CAA-EA-00001720' }
    })

    expect(rows.map((r) => r.key.text)).not.toContain('Test results')
  })

  test.each([
    [{ canTogglePublicVisibility: false, isVisibleToPublic: true }, []],
    [
      { canTogglePublicVisibility: true, isVisibleToPublic: true },
      ['Hide fuel from public list']
    ],
    [
      { canTogglePublicVisibility: true, isVisibleToPublic: false },
      ['Make fuel live on public list']
    ]
  ])('buildActions(%o) shows %o', (flags, expected) => {
    const { buttons } = buildActions({ id: 'F-1', ...flags })

    expect(buttons.map((button) => button.text)).toEqual(expected)
  })

  test('builds breadcrumbs, title and fallback name', () => {
    const viewModel = buildFuelRecordViewModel({
      id: 'F-1',
      name: '',
      status: 'pending',
      certifications
    })

    expect(viewModel.pageTitle).toBe('Fuel record for Unknown fuel')
    expect(viewModel.breadcrumbs.map((crumb) => crumb.text)).toEqual([
      'Home',
      'Fuel records',
      'Unknown fuel'
    ])
    expect(viewModel.statusDisplay.label).toBe('Pending government approval')
    expect(viewModel.publicListing.showLink).toBe(false)
  })

  test('falls back to pending for an unknown fuel status', () => {
    const viewModel = buildFuelRecordViewModel({
      id: 'F-1',
      name: 'Fuel',
      status: 'unexpected',
      certifications
    })

    expect(normalizeFuelStatus('unexpected')).toBe('pending')
    expect(normalizeFuelStatus('live')).toBe('live')
    expect(viewModel.fuel.status).toBe('pending')
    expect(viewModel.statusDisplay.label).toBe('Pending government approval')
  })

  test('falls back to the uncertified tag for an unknown certification status', () => {
    const rows = buildCertificationTableRows('F-1', {
      ...certifications,
      england: { status: 'unexpected', firstCertifiedAt: null }
    })

    expect(rows[0][1].html).toContain('Uncertified')
    expect(rows[0][1].html).toContain('govuk-tag--grey')
  })

  test('buildSubPageBreadcrumbs returns breadcrumbs and return link text', () => {
    expect(buildSubPageBreadcrumbs('Fuel', '/fuel-record/F-1')).toEqual({
      breadcrumbs: [
        { text: 'Home', href: '/manage-certification' },
        { text: 'Fuel records', href: '/fuel-records' },
        { text: 'Fuel', href: '/fuel-record/F-1' }
      ],
      returnToRecord: 'Return to record'
    })
  })

  describe('legacy record details', () => {
    const legacyFuelBase = {
      id: 'FUEL-L1',
      isLegacyRecord: true,
      legacy: {
        applicationId: '7756-0301',
        comments: ['First comment.', 'Second comment.']
      }
    }

    test('includes fuel details, legacy comments, application details, and action history when comments exist', () => {
      const rows = buildLegacyDetailsRows(legacyFuelBase)

      expect(rows.map((row) => row.key.text)).toEqual([
        'Fuel details',
        'Legacy comments',
        'Application 0301 details',
        'Action history'
      ])
    })

    test('omits the legacy comments row when there are no comments', () => {
      const rows = buildLegacyDetailsRows({
        ...legacyFuelBase,
        legacy: { applicationId: '7756-0301', comments: [] }
      })

      expect(rows.map((row) => row.key.text)).toEqual([
        'Fuel details',
        'Application 0301 details',
        'Action history'
      ])
    })

    test('omits the legacy comments row when comments field is absent', () => {
      const rows = buildLegacyDetailsRows({
        id: 'FUEL-L1',
        legacy: { applicationId: '7756-0301' }
      })

      expect(rows.map((row) => row.key.text)).not.toContain('Legacy comments')
    })

    test('legacy comments row links to the legacy-comments sub-page', () => {
      const rows = buildLegacyDetailsRows(legacyFuelBase)
      const commentsRow = rows.find((row) => row.key.text === 'Legacy comments')

      expect(commentsRow.actions.items[0].href).toBe(
        '/fuel-record/FUEL-L1/legacy-comments'
      )
    })

    test('buildFuelRecordViewModel uses legacy details rows for legacy records', () => {
      const viewModel = buildFuelRecordViewModel({
        id: 'FUEL-L1',
        name: 'Welsh Globrite',
        status: 'live',
        isLegacyRecord: true,
        legacy: { applicationId: '7756-0301', comments: ['A comment.'] },
        certifications
      })

      expect(viewModel.detailsRows.map((row) => row.key.text)).toEqual([
        'Fuel details',
        'Legacy comments',
        'Application 0301 details',
        'Action history'
      ])
    })
  })

  describe('rejected record details', () => {
    const rejectedFuel = {
      id: '0302',
      applicationId: '1234-0302',
      supplierType: 'Manufacture',
      technicalReview: {
        reviewedAt: '2026-01-10T00:00:00.000Z',
        reviewedBy: { name: 'Calvin May' }
      },
      hasTestResults: true
    }

    test('lists rejection details then fuel details, test results and application details', () => {
      const rows = buildRejectedDetailsRows(rejectedFuel)

      expect(rows.map((row) => row.key.text)).toEqual([
        'Date rejected',
        'Rejected by',
        'Fuel details',
        'Test results',
        'Application 0302 details - Manufacturer'
      ])
      expect(rows[0].value.text).toBe('10 January 2026')
      expect(rows[1].value.text).toBe('Calvin May')
      expect(rows[4].actions.items[0]).toEqual({
        href: '/fuel-record/0302/application-details',
        text: 'View',
        visuallyHiddenText: 'application details'
      })
    })

    test('omits the test results row when none were entered and labels a rebrander', () => {
      const rows = buildRejectedDetailsRows({
        ...rejectedFuel,
        supplierType: 'Rebrand',
        hasTestResults: false
      })

      expect(rows.map((row) => row.key.text)).not.toContain('Test results')
      expect(rows.at(-1).key.text).toBe('Application 0302 details - Rebrander')
    })
  })

  describe('legacy record details', () => {
    const legacyFuel = {
      id: 'FUEL-1',
      applicationId: null,
      supplierType: 'Manufacture',
      isLegacyRecord: true,
      legacy: { applicationId: 'CAA-EA-00000799', comments: ['Imported'] }
    }

    test.each(['Manufacture', 'Rebrand'])(
      'lists fuel details, legacy comments, application and action history for a %s legacy fuel',
      (supplierType) => {
        const rows = buildDetailsRows({ ...legacyFuel, supplierType })

        expect(rows.map((row) => row.key.text)).toEqual([
          'Fuel details',
          'Legacy comments',
          'Application CAA-EA-00000799 details',
          'Action history'
        ])
        expect(rows[1].actions.items[0]).toEqual({
          href: '/fuel-record/FUEL-1/legacy-comments',
          text: 'View',
          visuallyHiddenText: 'legacy comments'
        })
      }
    )

    test('omits legacy comments when there are none', () => {
      const rows = buildLegacyDetailsRows({
        ...legacyFuel,
        legacy: { applicationId: 'CAA-EA-00000799', comments: [] }
      })

      expect(rows.map((row) => row.key.text)).not.toContain('Legacy comments')
    })
  })
})
