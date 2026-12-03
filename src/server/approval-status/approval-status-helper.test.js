import { describe, it, expect } from 'vitest'
import {
  buildFormView,
  deriveNewStatus,
  getCurrentStatus
} from './approval-status-helper.js'

describe('approval-status-helper', () => {
  describe('getCurrentStatus', () => {
    it('reads nested country certification status when present', () => {
      const record = {
        certifications: {
          england: { status: 'certified' },
          scotland: { status: 'uncertified' }
        }
      }

      expect(getCurrentStatus(record, 'england')).toBe('certified')
      expect(getCurrentStatus(record, 'scotland')).toBe('uncertified')
      expect(getCurrentStatus(record, 'wales')).toBe('awaiting_decision')
      expect(getCurrentStatus(record, 'northern-ireland')).toBe(
        'awaiting_decision'
      )
    })

    it('reads top-level certification fields when nested certifications are absent', () => {
      const fuel = {
        englandCertification: { status: 'certified' },
        scotlandCertification: { status: 'uncertified' },
        walesCertification: { status: 'awaiting_decision' },
        nIrelandCertification: { status: 'certified' }
      }

      expect(getCurrentStatus(fuel, 'england')).toBe('certified')
      expect(getCurrentStatus(fuel, 'scotland')).toBe('uncertified')
      expect(getCurrentStatus(fuel, 'wales')).toBe('awaiting_decision')
      expect(getCurrentStatus(fuel, 'northern-ireland')).toBe('certified')
    })

    it('defaults to awaiting_decision when certification data is missing', () => {
      expect(getCurrentStatus({}, 'england')).toBe('awaiting_decision')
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

    it('returns selected status when awaiting decision and value is valid', () => {
      expect(deriveNewStatus('awaiting_decision', 'certified')).toBe(
        'certified'
      )
      expect(deriveNewStatus('awaiting_decision', 'uncertified')).toBe(
        'uncertified'
      )
    })

    it('returns null when awaiting decision and value is not a valid certification status', () => {
      expect(deriveNewStatus('awaiting_decision', 'yes')).toBeNull()
      expect(deriveNewStatus('awaiting_decision', 'no')).toBeNull()
      expect(deriveNewStatus('awaiting_decision', '')).toBeNull()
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
      expect(view.heading).toBe(
        'Change approval status in Northern Ireland for Briquettes'
      )
      expect(view.disclaimer).toBe(
        "You must only change the fuel's approval status if instructed to do so by an appropriate representative of the government of Northern Ireland."
      )
    })

    it('formats England disclaimer as "English government"', () => {
      const appliance = {
        id: 'APP-001',
        modelName: 'Eco Stove',
        certifications: {
          england: { status: 'awaiting_decision' }
        }
      }

      const view = buildFormView(
        appliance,
        'APP-001',
        'england',
        false,
        'appliance'
      )

      expect(view.heading).toBe('Set approval status in England for Eco Stove')
      expect(view.disclaimer).toBe(
        "You must only change the appliance's approval status if instructed to do so by an appropriate representative of the English government."
      )
    })
  })
})
