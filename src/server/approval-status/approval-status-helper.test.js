import { describe, it, expect } from 'vitest'
import {
  buildFormView,
  deriveNewStatus,
  getCurrentStatus
} from './approval-status-helper.js'

describe('approval-status-helper', () => {
  describe('getCurrentStatus', () => {
    it('reads top-level country certification status for appliances and fuels', () => {
      const record = {
        englandCertification: { status: 'certified' },
        scotlandCertification: { status: 'uncertified' }
      }

      expect(getCurrentStatus(record, 'england')).toBe('certified')
      expect(getCurrentStatus(record, 'scotland')).toBe('uncertified')
      expect(getCurrentStatus(record, 'wales')).toBe('awaiting_decision')
      expect(getCurrentStatus(record, 'northern-ireland')).toBe(
        'awaiting_decision'
      )
    })
  })

  describe('deriveNewStatus', () => {
    it('flips certified to uncertified when confirmed', () => {
      expect(deriveNewStatus('certified', 'yes')).toBe('uncertified')
      expect(deriveNewStatus('certified', 'no')).toBe('certified')
    })

    it('flips uncertified to certified when confirmed', () => {
      expect(deriveNewStatus('uncertified', 'yes')).toBe('certified')
      expect(deriveNewStatus('uncertified', 'no')).toBe('uncertified')
    })

    it('returns selected status directly when awaiting decision', () => {
      expect(deriveNewStatus('awaiting_decision', 'certified')).toBe(
        'certified'
      )
      expect(deriveNewStatus('awaiting_decision', 'uncertified')).toBe(
        'uncertified'
      )
    })
  })

  describe('buildFormView', () => {
    it('formats Northern Ireland disclaimer as "government of Northern Ireland"', () => {
      const fuel = {
        id: 'FUEL-001',
        name: 'Briquettes',
        nIrelandCertification: { status: 'certified' }
      }

      const view = buildFormView(
        fuel,
        'FUEL-001',
        'northern-ireland',
        false,
        'fuel'
      )

      expect(view.currentStatus).toBe('certified')
      expect(view.disclaimer).toBe(
        "You must only change the fuel's approval status if instructed to do so by an appropriate representative of the government of Northern Ireland."
      )
    })

    it('formats England disclaimer as "English government"', () => {
      const appliance = {
        id: 'APP-001',
        modelName: 'Eco Stove',
        englandCertification: { status: 'awaiting_decision' }
      }

      const view = buildFormView(
        appliance,
        'APP-001',
        'england',
        false,
        'appliance'
      )

      expect(view.disclaimer).toBe(
        "You must only change the appliance's approval status if instructed to do so by an appropriate representative of the English government."
      )
    })
  })
})
