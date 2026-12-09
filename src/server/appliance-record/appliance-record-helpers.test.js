import { describe, expect, test } from 'vitest'
import {
  buildActions,
  buildApplianceRecordData,
  buildDetailsRows,
  buildPublicListing,
  normalizeApplianceStatus
} from './appliance-record-helpers.js'

describe('appliance record helpers', () => {
  test('keeps valid backend appliance statuses and defaults the rest to pending', () => {
    expect(normalizeApplianceStatus('rejected')).toBe('rejected')
    expect(normalizeApplianceStatus('hidden')).toBe('hidden')
    expect(normalizeApplianceStatus('pending')).toBe('pending')
    expect(normalizeApplianceStatus('live')).toBe('live')
    expect(normalizeApplianceStatus(undefined)).toBe('pending')
  })

  test('builds the transformed appliance payload without changing the API contract', () => {
    const transformed = buildApplianceRecordData('APP-123', {
      id: 'APP-123',
      modelName: 'Test Model',
      applicationId: '0042',
      status: 'rejected',
      updatedAt: '2026-01-10T10:00:00.000Z',
      technicalReview: { reviewedBy: 'Calvin May' },
      canTogglePublicVisibility: false,
      isLegacyRecord: false,
      certifications: {
        england: { status: 'certified', lastCertifiedAt: null },
        scotland: { status: 'awaiting_decision', lastCertifiedAt: null },
        wales: { status: 'uncertified', lastCertifiedAt: null },
        northernIreland: { status: 'uncertified', lastCertifiedAt: null }
      }
    })

    expect(transformed.applianceStatus).toBe('rejected')
    expect(transformed.statusDisplay.label).toBe('Rejected')
    expect(transformed.certifications[0].status).toBe('certified')
    expect(transformed.certifications[1].status).toBe('awaiting_decision')
    expect(transformed.certifications[2].status).toBe('uncertified')
    expect(transformed.details[3].label).toBe('Application 0042 details')
    expect(transformed.publicListingUrl).toBe(
      'http://localhost:3000/details/appliances/APP-123/en'
    )
  })

  test('builds approval-status links that match the routed country slugs', () => {
    const { certifications } = buildApplianceRecordData('APP-123', {})

    expect(certifications.map((cert) => cert.changeUrl)).toEqual([
      'APP-123/approval-status-england',
      'APP-123/approval-status-scotland',
      'APP-123/approval-status-wales',
      'APP-123/approval-status-northern-ireland'
    ])
  })

  test('builds the public listing and action state for each appliance status', () => {
    const liveAppliance = {
      applianceStatus: 'live',
      publicListingUrl:
        'http://localhost:3000/details/appliances/APP-123/en',
      hideFromPublicUrl: '/appliance-record/APP-123/change-display-status',
      buttons: { hideFromPublic: true }
    }

    expect(buildPublicListing(liveAppliance)).toEqual({
      showLink: true,
      url: 'http://localhost:3000/details/appliances/APP-123/en',
      linkText: 'View public listing'
    })
    expect(buildActions(liveAppliance)).toEqual({
      buttons: [
        {
          text: 'Hide appliance from public list',
          href: '/appliance-record/APP-123/change-display-status',
          classes: 'govuk-button govuk-button--secondary'
        }
      ]
    })
  })

  test('builds the correct detail rows for legacy and non-legacy records', () => {
    const nonLegacy = {
      applianceStatus: 'live',
      isLegacyRecord: false,
      details: [
        {
          label: 'Appliance details',
          viewUrl: '/appliance-record/APP-123/appliance-details'
        }
      ]
    }

    const legacy = {
      applianceStatus: 'live',
      isLegacyRecord: true,
      id: 'APP-123',
      legacy: { applicationId: '0042' },
      details: []
    }

    expect(buildDetailsRows(nonLegacy)).toEqual([
      {
        key: { text: 'Appliance details' },
        actions: {
          items: [
            {
              href: '/appliance-record/APP-123/appliance-details',
              text: 'View',
              visuallyHiddenText: 'appliance details'
            }
          ]
        }
      }
    ])

    // No instructionManual or legacy.comments on this fixture, so both
    // conditional rows are hidden — application details is at index 1.
    expect(buildDetailsRows(legacy)[1].key.text).toBe(
      'Application 0042 details'
    )
  })

  test('uses the technical review timestamp for rejected records', () => {
    const rejected = {
      applianceStatus: 'rejected',
      isLegacyRecord: false,
      technicalReview: {
        reviewedAt: '2026-02-25T10:00:00.000Z',
        reviewedBy: { name: 'Calvin May' }
      },
      details: []
    }

    const rows = buildDetailsRows(rejected)

    expect(rows[0]).toMatchObject({
      key: { text: 'Date rejected' },
      value: { text: '25 February 2026' }
    })
    expect(rows[1]).toMatchObject({
      key: { text: 'Rejected by' },
      value: { text: 'Calvin May' }
    })
  })

  test('uses the reviewer name from the backend object payload', () => {
    const rejected = {
      applianceStatus: 'rejected',
      isLegacyRecord: false,
      technicalReview: {
        reviewedAt: '2026-02-25T10:00:00.000Z',
        reviewedBy: { name: 'Calvin May', email: 'calvin@example.com' }
      },
      details: []
    }

    const rows = buildDetailsRows(rejected)

    expect(rows[1]).toMatchObject({
      key: { text: 'Rejected by' },
      value: { text: 'Calvin May' }
    })
  })
})
