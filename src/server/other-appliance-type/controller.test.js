import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  handleOtherApplianceTypeRequest,
  handleOtherApplianceTypeDecisionRequest,
  otherApplianceTypeController,
  otherApplianceTypeDecisionController
} from './controller.js'
import { otherApplianceType } from './index.js'
import {
  getApplianceForOtherType,
  getSecondaryApplianceTypes,
  saveOtherApplianceType
} from './other-appliance-type-data.js'

vi.mock('./other-appliance-type-data.js', () => ({
  getApplianceForOtherType: vi.fn(),
  getSecondaryApplianceTypes: vi.fn(),
  saveOtherApplianceType: vi.fn()
}))

describe('other-appliance-type module', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should export controllers', () => {
    expect(otherApplianceTypeController).toBeDefined()
    expect(otherApplianceTypeController.handler).toBeDefined()
    expect(otherApplianceTypeDecisionController).toBeDefined()
    expect(otherApplianceTypeDecisionController.handler).toBeDefined()
  })

  it('should export plugin with correct name', () => {
    expect(otherApplianceType.plugin.name).toBe('otherApplianceType')
    expect(otherApplianceType.plugin.register).toBeDefined()
  })

  it('should have secondary appliance types defined in routes', () => {
    expect(otherApplianceType.plugin).toBeDefined()
  })

  it('should render radio buttons using value as the displayed label', async () => {
    getApplianceForOtherType.mockResolvedValue({
      data: { modelName: 'Model X', otherApplianceType: 'Air heater' }
    })
    getSecondaryApplianceTypes.mockResolvedValue([
      { value: 'Air heater', isPrimary: false },
      { value: 'Gasifier', isPrimary: false }
    ])

    const code = vi.fn().mockReturnThis()
    const h = { view: vi.fn(() => ({ code })) }

    await handleOtherApplianceTypeRequest(
      { params: { applianceId: 'abc123' } },
      h
    )

    expect(h.view).toHaveBeenCalledTimes(1)
    expect(h.view.mock.calls[0][1].otherApplianceTypeItems).toEqual([
      {
        value: 'Air heater',
        text: 'Air heater',
        checked: true,
        id: 'otherApplianceType-air-heater'
      },
      {
        value: 'Gasifier',
        text: 'Gasifier',
        checked: false,
        id: 'otherApplianceType-gasifier'
      }
    ])
  })

  it('should validate against DB-backed secondary values before saving', async () => {
    getApplianceForOtherType.mockResolvedValue({
      data: { modelName: 'Model X' }
    })
    getSecondaryApplianceTypes.mockResolvedValue([
      { value: 'Air heater', isPrimary: false },
      { value: 'Gasifier', isPrimary: false }
    ])

    const code = vi.fn().mockReturnThis()
    const h = { view: vi.fn(() => ({ code })) }

    await handleOtherApplianceTypeDecisionRequest(
      {
        params: { applianceId: 'abc123' },
        payload: { otherApplianceType: 'Unknown type' }
      },
      h
    )

    expect(code).toHaveBeenCalledWith(400)
    expect(saveOtherApplianceType).not.toHaveBeenCalled()
    expect(h.view.mock.calls[0][1].otherApplianceTypeItems).toEqual([
      {
        value: 'Air heater',
        text: 'Air heater',
        checked: false,
        id: 'otherApplianceType-air-heater'
      },
      {
        value: 'Gasifier',
        text: 'Gasifier',
        checked: false,
        id: 'otherApplianceType-gasifier'
      }
    ])
  })

  describe('AC4 - no other appliance type selected', () => {
    let server

    beforeAll(async () => {
      const { createServer } = await import('../server.js')
      server = await createServer()
      await server.initialize()
    })

    afterAll(async () => {
      await server.stop({ timeout: 0 })
    })

    it('shows the GOV.UK error summary and inline error when nothing is submitted', async () => {
      getApplianceForOtherType.mockResolvedValue({
        data: { id: 'abc123', modelName: 'Model X' }
      })
      getSecondaryApplianceTypes.mockResolvedValue([
        { value: 'Air heater', isPrimary: false }
      ])

      const { result, statusCode } = await server.inject({
        method: 'POST',
        url: '/review-appliance/abc123/other-appliance-type',
        auth: {
          strategy: 'session',
          credentials: { isAuthenticated: true, user: { id: '3' } }
        }
      })

      expect(statusCode).toBe(400)
      expect(result).toContain('There is a problem')
      expect(result).toContain('href="#otherApplianceType-air-heater"')
      expect(result).toContain('govuk-error-message')
      expect(result).toContain('Select an other appliance type')
      expect(result).toContain('Error: Select other appliance type for Model X')
      expect(saveOtherApplianceType).not.toHaveBeenCalled()
    })
  })
})
