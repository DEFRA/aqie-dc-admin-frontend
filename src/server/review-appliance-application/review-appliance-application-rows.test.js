import { describe, expect, test } from 'vitest'
import {
  formatAddress,
  toApplianceRows
} from './review-appliance-application-rows.js'

describe('formatAddress', () => {
  test('returns the fullAddress lines', () => {
    expect(formatAddress({ fullAddress: ['Line 1', 'Line 2'] })).toEqual([
      'Line 1',
      'Line 2'
    ])
  })

  test('returns an empty array when fullAddress is missing', () => {
    expect(formatAddress({})).toEqual([])
  })
})

describe('toApplianceRows', () => {
  test.each([
    ['new', 'Start review', 'Not started', 'govuk-tag--grey'],
    ['in_review', 'Continue review', 'In progress', 'govuk-tag--yellow'],
    ['accepted', 'Edit review', 'Accepted', 'govuk-tag--green'],
    ['rejected', 'Edit review', 'Rejected', 'govuk-tag--red']
  ])(
    'maps status %s to the review row',
    (status, actionText, label, colour) => {
      expect(
        toApplianceRows(
          [
            {
              id: 'appliance-1',
              modelName: 'Boiler 1',
              technicalReview: { status }
            }
          ],
          'app-1'
        )
      ).toEqual([
        {
          modelName: 'Boiler 1',
          id: 'appliance-1',
          tag: { text: actionText, label, colour },
          actionHref:
            '/review-appliance-application/app-1/review-appliance/appliance-1',
          actionText
        }
      ])
    }
  )

  test('falls back to the new status and encodes route parameters', () => {
    expect(
      toApplianceRows(
        [{ id: 'appliance / 1', modelName: 'Boiler 1' }],
        'app / 1'
      )
    ).toEqual([
      expect.objectContaining({
        tag: {
          text: 'Start review',
          label: 'Not started',
          colour: 'govuk-tag--grey'
        },
        actionHref:
          '/review-appliance-application/app%20%2F%201/review-appliance/appliance%20%2F%201'
      })
    ])
  })

  test('returns an empty array when linkedItems are missing', () => {
    expect(toApplianceRows(undefined, 'app-1')).toEqual([])
  })
})
