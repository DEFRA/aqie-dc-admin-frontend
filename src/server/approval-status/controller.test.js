import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  approvalsStatusController,
  approvalsStatusDecisionController,
  fuelApprovalStatusController,
  fuelApprovalStatusDecisionController
} from './controller.js'
import * as approvalStatusData from './approval-status-data.js'

// Mock the data module
vi.mock('./approval-status-data.js', () => ({
  getApplianceForApprovalStatus: vi.fn(),
  updateCertificationStatus: vi.fn(),
  getFuelForApprovalStatus: vi.fn(),
  updateFuelCertificationStatus: vi.fn()
}))

const defaultUser = { name: 'Test User', email: 'test@example.com' }

describe('Approval Status Controller', () => {
  let mockRequest
  let mockH

  beforeEach(() => {
    vi.clearAllMocks()

    mockH = {
      view: vi.fn((template, data) => ({
        code: vi.fn((statusCode) => ({ statusCode, template, data }))
      })),
      redirect: vi.fn((path) => ({ redirect: path }))
    }

    mockRequest = {
      params: {
        applianceId: 'APP-001',
        country: 'england'
      },
      payload: {
        decision: 'yes'
      },
      auth: {
        credentials: { user: defaultUser }
      }
    }
  })

  describe('approvalsStatusController (GET)', () => {
    it('should render approval status form for certified appliance', async () => {
      const mockAppliance = {
        id: 'APP-001',
        modelName: 'Test Stove',
        certifications: {
          england: {
            status: 'certified',
            decidedAt: new Date('2026-01-01'),
            decidedBy: { name: 'John', email: 'john@example.com' }
          }
        }
      }

      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: mockAppliance
      })

      await approvalsStatusController.handler(mockRequest, mockH)

      expect(mockH.view).toHaveBeenCalled()
      const [template, viewData] = mockH.view.mock.calls[0]
      expect(template).toBe('approval-status/index')
      expect(viewData.appliance).toEqual(mockAppliance)
      expect(viewData.currentStatus).toBe('certified')
      expect(viewData.question).toContain('uncertified')
      expect(viewData.recordHref).toBe('/appliance-record/APP-001')
    })

    it('should render approval status form for uncertified appliance', async () => {
      const mockAppliance = {
        id: 'APP-001',
        modelName: 'Test Stove',
        certifications: {
          england: {
            status: 'uncertified',
            decidedAt: new Date('2026-02-01'),
            decidedBy: { name: 'Jane', email: 'jane@example.com' }
          }
        }
      }

      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: mockAppliance
      })

      await approvalsStatusController.handler(mockRequest, mockH)

      const [, viewData] = mockH.view.mock.calls[0]
      expect(viewData.currentStatus).toBe('uncertified')
      expect(viewData.question).toContain('certified')
    })

    it('should render approval status form for awaiting_decision appliance', async () => {
      const mockAppliance = {
        id: 'APP-001',
        modelName: 'Test Stove',
        certifications: {
          england: {
            status: 'awaiting_decision'
          }
        }
      }

      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: mockAppliance
      })

      await approvalsStatusController.handler(mockRequest, mockH)

      const [, viewData] = mockH.view.mock.calls[0]
      expect(viewData.currentStatus).toBe('awaiting_decision')
      expect(viewData.radioOptions.length).toBe(2)
      expect(viewData.radioOptions[0].value).toBe('certified')
      expect(viewData.radioOptions[1].value).toBe('uncertified')
    })

    it('should treat a missing certification as awaiting_decision', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: { id: 'APP-001', modelName: 'Test Stove' }
      })

      await approvalsStatusController.handler(mockRequest, mockH)

      const [, viewData] = mockH.view.mock.calls[0]
      expect(viewData.currentStatus).toBe('awaiting_decision')
    })

    it('should handle all four countries', async () => {
      const mockAppliance = {
        id: 'APP-001',
        modelName: 'Test Stove',
        certifications: {
          england: { status: 'certified' },
          scotland: { status: 'uncertified' },
          wales: { status: 'awaiting_decision' },
          northernIreland: { status: 'awaiting_decision' }
        }
      }

      const countries = ['england', 'scotland', 'wales', 'northern-ireland']
      const expectedCountryNames = [
        'England',
        'Scotland',
        'Wales',
        'Northern Ireland'
      ]

      for (let i = 0; i < countries.length; i++) {
        approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
          data: mockAppliance
        })

        mockRequest.params.country = countries[i]

        await approvalsStatusController.handler(mockRequest, mockH)

        const [, viewData] = mockH.view.mock.calls[i]
        expect(viewData.heading).toContain(expectedCountryNames[i])
      }
    })

    it('should handle appliance not found', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce(
        null
      )

      const result = await approvalsStatusController.handler(mockRequest, mockH)

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(404)
    })

    it('should handle API errors', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockRejectedValueOnce(
        new Error('API Error')
      )

      const result = await approvalsStatusController.handler(mockRequest, mockH)

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(500)
    })

    it.each([400, 409])(
      'should return %i when backend returns %i loading appliance',
      async (statusCode) => {
        const backendError = new Error('Backend error')
        backendError.status = statusCode
        approvalStatusData.getApplianceForApprovalStatus.mockRejectedValueOnce(
          backendError
        )

        const result = await approvalsStatusController.handler(
          mockRequest,
          mockH
        )

        expect(mockH.view).toHaveBeenCalledWith(
          'error/index',
          expect.any(Object)
        )
        expect(result.statusCode).toBe(statusCode)
      }
    )

    it('should set correct radio options for certified status', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          modelName: 'Test Stove',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })

      await approvalsStatusController.handler(mockRequest, mockH)

      const [, viewData] = mockH.view.mock.calls[0]
      expect(viewData.radioOptions.length).toBe(2)
      expect(viewData.radioOptions[0].value).toBe('yes')
      expect(viewData.radioOptions[1].value).toBe('no')
    })
  })

  describe('approvalsStatusDecisionController (POST)', () => {
    it('should send uncertified when decision is yes for certified', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          modelName: 'Test Stove',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })
      approvalStatusData.updateCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.payload.decision = 'yes'

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(approvalStatusData.updateCertificationStatus).toHaveBeenCalledWith(
        'APP-001',
        'england',
        'uncertified',
        defaultUser
      )
      expect(result.redirect).toContain('/appliance-record/APP-001')
    })

    it('should send certified when decision is yes for uncertified', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          modelName: 'Test Stove',
          certifications: {
            england: { status: 'uncertified' }
          }
        }
      })
      approvalStatusData.updateCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.payload.decision = 'yes'

      await approvalsStatusDecisionController.handler(mockRequest, mockH)

      expect(approvalStatusData.updateCertificationStatus).toHaveBeenCalledWith(
        'APP-001',
        'england',
        'certified',
        defaultUser
      )
    })

    it('should use the signed-in user for decidedBy', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })
      approvalStatusData.updateCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.auth = {
        credentials: { user: { name: 'Ada', email: 'ada@example.com' } }
      }

      await approvalsStatusDecisionController.handler(mockRequest, mockH)

      expect(approvalStatusData.updateCertificationStatus).toHaveBeenCalledWith(
        'APP-001',
        'england',
        'uncertified',
        { name: 'Ada', email: 'ada@example.com' }
      )
    })

    it('should update to certified when awaiting decision and certified selected', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          certifications: {
            england: { status: 'awaiting_decision' }
          }
        }
      })
      approvalStatusData.updateCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.payload.decision = 'certified'

      await approvalsStatusDecisionController.handler(mockRequest, mockH)

      expect(approvalStatusData.updateCertificationStatus).toHaveBeenCalledWith(
        'APP-001',
        'england',
        'certified',
        defaultUser
      )
    })

    it('should update to uncertified when awaiting decision and uncertified selected', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          certifications: {
            england: { status: 'awaiting_decision' }
          }
        }
      })
      approvalStatusData.updateCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.payload.decision = 'uncertified'

      await approvalsStatusDecisionController.handler(mockRequest, mockH)

      expect(approvalStatusData.updateCertificationStatus).toHaveBeenCalledWith(
        'APP-001',
        'england',
        'uncertified',
        defaultUser
      )
    })

    it('should show an error and not update when nothing is selected (yes/no)', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          modelName: 'Test Stove',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })

      mockRequest.payload = {}

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateCertificationStatus
      ).not.toHaveBeenCalled()
      expect(result.statusCode).toBe(400)
      expect(result.template).toBe('approval-status/index')
      expect(result.data.error).toEqual({
        message: 'Please select an option',
        href: '#decision-0'
      })
      expect(result.data.pageTitle).toMatch(/^Error: /)
      expect(result.data.radioOptions.map((o) => o.value)).toEqual([
        'yes',
        'no'
      ])
    })

    it('should link the error to the first radio when awaiting a decision', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          modelName: 'Test Stove',
          certifications: {
            england: { status: 'awaiting_decision' }
          }
        }
      })

      mockRequest.payload = {}

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(result.statusCode).toBe(400)
      expect(result.data.error.href).toBe('#decision-certified')
      expect(
        approvalStatusData.updateCertificationStatus
      ).not.toHaveBeenCalled()
    })

    it('should not show an error on a normal GET', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          modelName: 'Test Stove',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })

      await approvalsStatusController.handler(mockRequest, mockH)

      const [, viewData] = mockH.view.mock.calls[0]
      expect(viewData.error).toBeNull()
      expect(viewData.pageTitle).not.toMatch(/^Error: /)
    })

    it('should not update when decision is no', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })

      mockRequest.payload.decision = 'no'

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateCertificationStatus
      ).not.toHaveBeenCalled()
      expect(result.redirect).toContain('/appliance-record/APP-001')
    })

    it('should redirect to appliance record on success', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })
      approvalStatusData.updateCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(result.redirect).toBe('/appliance-record/APP-001')
    })

    it('should handle appliance not found', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce(
        null
      )

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(404)
    })

    it('should reject the request when auth credentials are missing', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })

      mockRequest.auth = undefined

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateCertificationStatus
      ).not.toHaveBeenCalled()
      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(500)
    })

    it('should handle update errors', async () => {
      approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'APP-001',
          certifications: {
            england: { status: 'certified' }
          }
        }
      })
      approvalStatusData.updateCertificationStatus.mockRejectedValueOnce(
        new Error('Update failed')
      )

      const result = await approvalsStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(500)
    })

    it.each([400, 409])(
      'should return %i when backend returns %i updating appliance status',
      async (statusCode) => {
        approvalStatusData.getApplianceForApprovalStatus.mockResolvedValueOnce({
          data: {
            id: 'APP-001',
            certifications: { england: { status: 'certified' } }
          }
        })
        const backendError = new Error('Backend error')
        backendError.status = statusCode
        approvalStatusData.updateCertificationStatus.mockRejectedValueOnce(
          backendError
        )

        const result = await approvalsStatusDecisionController.handler(
          mockRequest,
          mockH
        )

        expect(mockH.view).toHaveBeenCalledWith(
          'error/index',
          expect.any(Object)
        )
        expect(result.statusCode).toBe(statusCode)
      }
    )
  })

  describe('fuelApprovalStatusController (GET)', () => {
    beforeEach(() => {
      mockRequest.params = {
        fuelId: 'FUEL-001',
        country: 'wales'
      }
    })

    it('should render approval status form for certified fuel', async () => {
      const mockFuel = {
        id: 'FUEL-001',
        name: 'Cosytherm Briquettes',
        certifications: {
          england: { status: 'awaiting_decision' },
          scotland: { status: 'awaiting_decision' },
          wales: { status: 'certified' },
          northernIreland: { status: 'awaiting_decision' }
        }
      }

      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: mockFuel
      })

      await fuelApprovalStatusController.handler(mockRequest, mockH)

      expect(mockH.view).toHaveBeenCalled()
      const [template, viewData] = mockH.view.mock.calls[0]
      expect(template).toBe('approval-status/index')
      expect(viewData.fuel).toEqual(mockFuel)
      expect(viewData.entityType).toBe('fuel')
      expect(viewData.heading).toBe(
        'Change approval status in Wales for Cosytherm Briquettes'
      )
      expect(viewData.disclaimer).toBe(
        "You must only change the fuel's approval status if instructed to do so by an appropriate representative of the Welsh government."
      )
      expect(viewData.question).toBe(
        'Do you want to change the approval status for this fuel to uncertified in Wales?'
      )
      expect(viewData.currentStatus).toBe('certified')
      expect(viewData.radioOptions.map((o) => o.value)).toEqual(['yes', 'no'])
      expect(viewData.recordHref).toBe('/fuel-record/FUEL-001')
    })

    it('should render approval status form for uncertified fuel', async () => {
      const mockFuel = {
        id: 'FUEL-001',
        name: 'Cosytherm Briquettes',
        certifications: {
          wales: { status: 'uncertified' }
        }
      }

      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: mockFuel
      })

      await fuelApprovalStatusController.handler(mockRequest, mockH)

      const [, viewData] = mockH.view.mock.calls[0]
      expect(viewData.currentStatus).toBe('uncertified')
      expect(viewData.heading).toBe(
        'Change approval status in Wales for Cosytherm Briquettes'
      )
      expect(viewData.question).toContain('to certified')
      expect(viewData.radioOptions.map((o) => o.value)).toEqual(['yes', 'no'])
    })

    it('should render approval status form for awaiting_decision or missing country fuel', async () => {
      const mockFuel = {
        id: 'FUEL-001',
        name: 'Cosytherm Briquettes',
        certifications: {
          wales: { status: 'awaiting_decision' }
        }
      }

      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: mockFuel
      })

      await fuelApprovalStatusController.handler(mockRequest, mockH)

      const [, viewData] = mockH.view.mock.calls[0]
      expect(viewData.currentStatus).toBe('awaiting_decision')
      expect(viewData.heading).toBe(
        'Set approval status in Wales for Cosytherm Briquettes'
      )
      expect(viewData.radioOptions.map((o) => o.value)).toEqual([
        'certified',
        'uncertified'
      ])
    })

    it('should handle all four countries for fuels including northernIreland key', async () => {
      const mockFuel = {
        id: 'FUEL-001',
        name: 'Cosytherm Briquettes',
        certifications: {
          england: { status: 'certified' },
          scotland: { status: 'uncertified' },
          wales: { status: 'awaiting_decision' },
          northernIreland: { status: 'certified' }
        }
      }

      const countries = ['england', 'scotland', 'wales', 'northern-ireland']
      const expectedCountryNames = [
        'England',
        'Scotland',
        'Wales',
        'Northern Ireland'
      ]
      const expectedGovernments = [
        'English government',
        'Scottish government',
        'Welsh government',
        'government of Northern Ireland'
      ]
      const expectedStatuses = [
        'certified',
        'uncertified',
        'awaiting_decision',
        'certified'
      ]

      for (let i = 0; i < countries.length; i++) {
        approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
          data: mockFuel
        })

        mockRequest.params.country = countries[i]

        await fuelApprovalStatusController.handler(mockRequest, mockH)

        const [, viewData] = mockH.view.mock.calls[i]
        expect(viewData.heading).toContain(expectedCountryNames[i])
        expect(viewData.disclaimer).toContain(expectedGovernments[i])
        expect(viewData.currentStatus).toBe(expectedStatuses[i])
      }
    })

    it('should handle fuel not found (null data)', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce(null)

      const result = await fuelApprovalStatusController.handler(
        mockRequest,
        mockH
      )

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(404)
    })

    it('should handle fuel not found (404 error thrown)', async () => {
      const notFoundError = new Error('Not found')
      notFoundError.status = 404
      approvalStatusData.getFuelForApprovalStatus.mockRejectedValueOnce(
        notFoundError
      )

      const result = await fuelApprovalStatusController.handler(
        mockRequest,
        mockH
      )

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(404)
    })

    it('should handle API errors', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockRejectedValueOnce(
        new Error('API Error')
      )

      const result = await fuelApprovalStatusController.handler(
        mockRequest,
        mockH
      )

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(500)
    })

    it.each([400, 409])(
      'should return %i when backend returns %i loading fuel',
      async (statusCode) => {
        const backendError = new Error('Backend error')
        backendError.status = statusCode
        approvalStatusData.getFuelForApprovalStatus.mockRejectedValueOnce(
          backendError
        )

        const result = await fuelApprovalStatusController.handler(
          mockRequest,
          mockH
        )

        expect(mockH.view).toHaveBeenCalledWith(
          'error/index',
          expect.any(Object)
        )
        expect(result.statusCode).toBe(statusCode)
      }
    )
  })

  describe('fuelApprovalStatusDecisionController (POST)', () => {
    beforeEach(() => {
      mockRequest.params = {
        fuelId: 'FUEL-001',
        country: 'wales'
      }
    })

    it('should send uncertified when decision is yes for certified fuel', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'FUEL-001',
          name: 'Cosytherm Briquettes',
          certifications: {
            wales: { status: 'certified' }
          }
        }
      })
      approvalStatusData.updateFuelCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.payload.decision = 'yes'

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateFuelCertificationStatus
      ).toHaveBeenCalledWith('FUEL-001', 'wales', 'uncertified', defaultUser)
      expect(result.redirect).toBe('/fuel-record/FUEL-001')
    })

    it('should send certified when decision is yes for uncertified fuel', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'FUEL-001',
          name: 'Cosytherm Briquettes',
          certifications: {
            wales: { status: 'uncertified' }
          }
        }
      })
      approvalStatusData.updateFuelCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.payload.decision = 'yes'

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateFuelCertificationStatus
      ).toHaveBeenCalledWith('FUEL-001', 'wales', 'certified', defaultUser)
      expect(result.redirect).toBe('/fuel-record/FUEL-001')
    })

    it('should update to certified when awaiting decision and certified selected', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'FUEL-001',
          name: 'Cosytherm Briquettes',
          certifications: {
            wales: { status: 'awaiting_decision' }
          }
        }
      })
      approvalStatusData.updateFuelCertificationStatus.mockResolvedValueOnce({
        success: true
      })

      mockRequest.payload.decision = 'certified'
      mockRequest.auth = {
        credentials: { user: { name: 'Ada', email: 'ada@example.com' } }
      }

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateFuelCertificationStatus
      ).toHaveBeenCalledWith('FUEL-001', 'wales', 'certified', {
        name: 'Ada',
        email: 'ada@example.com'
      })
      expect(result.redirect).toBe('/fuel-record/FUEL-001')
    })

    it('should show an error and not update when nothing is selected', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'FUEL-001',
          name: 'Cosytherm Briquettes',
          certifications: {
            wales: { status: 'certified' }
          }
        }
      })

      mockRequest.payload = {}

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateFuelCertificationStatus
      ).not.toHaveBeenCalled()
      expect(result.statusCode).toBe(400)
      expect(result.template).toBe('approval-status/index')
      expect(result.data.error).toEqual({
        message: 'Please select an option',
        href: '#decision-0'
      })
      expect(result.data.entityType).toBe('fuel')
    })

    it('should not update and should redirect when decision is no', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'FUEL-001',
          name: 'Cosytherm Briquettes',
          certifications: {
            wales: { status: 'certified' }
          }
        }
      })

      mockRequest.payload.decision = 'no'

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateFuelCertificationStatus
      ).not.toHaveBeenCalled()
      expect(result.redirect).toBe('/fuel-record/FUEL-001')
    })

    it('should reject the request when auth credentials are missing', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'FUEL-001',
          name: 'Cosytherm Briquettes',
          certifications: {
            wales: { status: 'certified' }
          }
        }
      })

      mockRequest.auth = undefined

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(
        approvalStatusData.updateFuelCertificationStatus
      ).not.toHaveBeenCalled()
      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(500)
    })

    it('should handle fuel not found (404 error thrown)', async () => {
      const notFoundError = new Error('Not found')
      notFoundError.status = 404
      approvalStatusData.getFuelForApprovalStatus.mockRejectedValueOnce(
        notFoundError
      )

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(404)
    })

    it('should handle update errors', async () => {
      approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
        data: {
          id: 'FUEL-001',
          name: 'Cosytherm Briquettes',
          certifications: {
            wales: { status: 'certified' }
          }
        }
      })
      approvalStatusData.updateFuelCertificationStatus.mockRejectedValueOnce(
        new Error('Update failed')
      )

      const result = await fuelApprovalStatusDecisionController.handler(
        mockRequest,
        mockH
      )

      expect(mockH.view).toHaveBeenCalledWith('error/index', expect.any(Object))
      expect(result.statusCode).toBe(500)
    })

    it.each([400, 409])(
      'should return %i when backend returns %i updating fuel status',
      async (statusCode) => {
        approvalStatusData.getFuelForApprovalStatus.mockResolvedValueOnce({
          data: {
            id: 'FUEL-001',
            name: 'Cosytherm Briquettes',
            certifications: { wales: { status: 'certified' } }
          }
        })
        const backendError = new Error('Backend error')
        backendError.status = statusCode
        approvalStatusData.updateFuelCertificationStatus.mockRejectedValueOnce(
          backendError
        )

        const result = await fuelApprovalStatusDecisionController.handler(
          mockRequest,
          mockH
        )

        expect(mockH.view).toHaveBeenCalledWith(
          'error/index',
          expect.any(Object)
        )
        expect(result.statusCode).toBe(statusCode)
      }
    )
  })
})
