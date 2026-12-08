import { beforeEach, describe, expect, test, vi } from 'vitest'
import { statusCodes } from '../../common/constants/status-codes.js'
import { handleFuelApplicationDetailsRequest } from './controller.js'

const { getFuelDetailMock, getApplicationDetailsMock } = vi.hoisted(() => ({
  getFuelDetailMock: vi.fn(),
  getApplicationDetailsMock: vi.fn()
}))

vi.mock('./application-details-data.js', () => ({
  getFuelDetail: getFuelDetailMock,
  getApplicationDetails: getApplicationDetailsMock
}))

vi.mock('../../common/helpers/logging/logger.js', () => ({
  createLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn()
  })
}))

// Company, contact and fuel-specific fields live on the fuel record, not the
// application document — mirroring the appliance-record pattern.
const baseFuel = {
  id: 'FUEL-1',
  name: 'Cosytherm Briquettes',
  applicationId: 'app-uuid-123',
  isLegacyRecord: false,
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

// Only the application date comes from the application document.
const baseApplication = {
  id: 'app-uuid-123',
  submittedAt: '2025-01-01T00:00:00.000Z'
}

function toolkit() {
  const code = vi.fn().mockReturnValue('rendered')
  return {
    view: vi.fn().mockReturnValue({ code }),
    code
  }
}

describe('#handleFuelApplicationDetailsRequest', () => {
  beforeEach(() => {
    getFuelDetailMock.mockReset()
    getApplicationDetailsMock.mockReset()
  })

  test('fetches the fuel by the route fuelId', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(getFuelDetailMock).toHaveBeenCalledWith('FUEL-1')
  })

  test('uses applicationId from the fuel response to fetch the application', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(getApplicationDetailsMock).toHaveBeenCalledWith('app-uuid-123')
  })

  test('renders with heading and title including the applicationId', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(h.view).toHaveBeenCalledWith(
      'fuel-record/application-details/index',
      expect.objectContaining({
        pageTitle: 'Application app-uuid-123 details',
        heading: 'Application app-uuid-123 details'
      })
    )
  })

  test('strips the 4-digit prefix from the applicationId in the title', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({
      data: { ...baseApplication, id: '7756-0307' }
    })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(h.view).toHaveBeenCalledWith(
      'fuel-record/application-details/index',
      expect.objectContaining({
        pageTitle: 'Application 0307 details',
        heading: 'Application 0307 details'
      })
    )
  })

  test('renders "Application details" as title when application.id is absent', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({
      data: { ...baseApplication, id: undefined }
    })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(h.view).toHaveBeenCalledWith(
      'fuel-record/application-details/index',
      expect.objectContaining({
        pageTitle: 'Application details',
        heading: 'Application details'
      })
    )
  })

  test('builds 12 summary rows', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.summaryRows).toHaveLength(12)
  })

  test('reads company, contact and fuel-specific fields from the fuel record', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    const [, viewModel] = h.view.mock.calls[0]
    const valueFor = (label) =>
      viewModel.summaryRows.find((row) => row.key.text === label).value.text

    expect(valueFor('Company name')).toBe('Andrew Coyle Coal Ltd')
    expect(valueFor('Main contact name')).toBe('John Doe')
    expect(valueFor('Main contact email')).toBe('john.doe@acoyle.co.uk')
    expect(valueFor('Responsible person')).toBe('Fred Doe')
    expect(valueFor('Responsible person email')).toBe('fred.doe@acoyle.co.uk')
    expect(valueFor('Customer complaints system in place?')).toBe('Yes')
    expect(valueFor('How do they sell the fuel?')).toBe('Bagged at source')
    expect(valueFor('Manufacturer or reseller?')).toBe('Manufacturer')
  })

  test('formats submittedAt as "d MMMM yyyy"', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    const [, viewModel] = h.view.mock.calls[0]
    const dateRow = viewModel.summaryRows.find(
      (row) => row.key.text === 'Application date'
    )
    expect(dateRow.value.text).toBe('1 January 2025')
  })

  test('builds company address from fullAddress lines joined with <br>', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    const [, viewModel] = h.view.mock.calls[0]
    const addressRow = viewModel.summaryRows.find(
      (row) => row.key.text === 'Company address'
    )
    expect(addressRow.value.html).toBe(
      '11 Carrakeel Drive<br>Maydown<br>Derry/Londonderry<br>BT47 6UQ<br>United Kingdom'
    )
  })

  test('escapes HTML in address lines', async () => {
    getFuelDetailMock.mockResolvedValue({
      data: {
        ...baseFuel,
        fullAddress: ['Smith & Sons', '<script>alert(1)</script>']
      }
    })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    const [, viewModel] = h.view.mock.calls[0]
    const addressRow = viewModel.summaryRows.find(
      (row) => row.key.text === 'Company address'
    )
    expect(addressRow.value.html).toBe(
      'Smith &amp; Sons<br>&lt;script&gt;alert(1)&lt;/script&gt;'
    )
  })

  test('skips the application fetch when applicationId is absent', async () => {
    getFuelDetailMock.mockResolvedValue({
      data: { ...baseFuel, applicationId: undefined }
    })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(getApplicationDetailsMock).not.toHaveBeenCalled()
    expect(h.view).toHaveBeenCalledWith(
      'fuel-record/application-details/index',
      expect.objectContaining({
        pageTitle: 'Application details'
      })
    )
  })

  test('sets correct back link, return href, and breadcrumbs', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockResolvedValue({ data: baseApplication })
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.backLink.href).toBe('/fuel-record/FUEL-1')
    expect(viewModel.returnHref).toBe('/fuel-record/FUEL-1')
    expect(viewModel.breadcrumbs).toEqual([
      { text: 'Home', href: '/manage-certification' },
      { text: 'Fuel records', href: '/fuel-records' },
      { text: 'Cosytherm Briquettes', href: '/fuel-record/FUEL-1' }
    ])
  })

  describe('legacy records (isLegacyRecord: true)', () => {
    const legacyFuel = {
      ...baseFuel,
      isLegacyRecord: true,
      applicationId: null,
      companyName: 'Andrew Coyle Coal Ltd',
      fullAddress: ['11 Carrakeel Drive', 'Maydown', 'BT47 6UQ'],
      legacy: {
        applicationId: 'CAA-EA-00001720',
        linkedApplicationIds: ['CAA-EA-00000850']
      }
    }

    test('does not fetch an application and titles the page with legacy.applicationId', async () => {
      getFuelDetailMock.mockResolvedValue({ data: legacyFuel })
      const h = toolkit()

      await handleFuelApplicationDetailsRequest(
        { params: { fuelId: 'FUEL-1' } },
        h
      )

      expect(getApplicationDetailsMock).not.toHaveBeenCalled()
      expect(h.view).toHaveBeenCalledWith(
        'fuel-record/application-details/index',
        expect.objectContaining({
          heading: 'Application CAA-EA-00001720 details'
        })
      )
    })

    test('renders 3 summary rows for a legacy record with address present', async () => {
      getFuelDetailMock.mockResolvedValue({ data: legacyFuel })
      const h = toolkit()

      await handleFuelApplicationDetailsRequest(
        { params: { fuelId: 'FUEL-1' } },
        h
      )

      const [, viewModel] = h.view.mock.calls[0]
      expect(viewModel.summaryRows).toHaveLength(3)
    })

    test('renders linked legacy applications row', async () => {
      getFuelDetailMock.mockResolvedValue({ data: legacyFuel })
      const h = toolkit()

      await handleFuelApplicationDetailsRequest(
        { params: { fuelId: 'FUEL-1' } },
        h
      )

      const [, viewModel] = h.view.mock.calls[0]
      const linkedRow = viewModel.summaryRows.find(
        (row) => row.key.text === 'Linked legacy applications'
      )
      expect(linkedRow.value.text).toBe('CAA-EA-00000850')
    })

    test('omits linked legacy applications row when linkedApplicationIds is empty', async () => {
      getFuelDetailMock.mockResolvedValue({
        data: {
          ...legacyFuel,
          legacy: { applicationId: 'CAA-EA-00001720', linkedApplicationIds: [] }
        }
      })
      const h = toolkit()

      await handleFuelApplicationDetailsRequest(
        { params: { fuelId: 'FUEL-1' } },
        h
      )

      const [, viewModel] = h.view.mock.calls[0]
      expect(
        viewModel.summaryRows.find(
          (row) => row.key.text === 'Linked legacy applications'
        )
      ).toBeUndefined()
      expect(viewModel.summaryRows).toHaveLength(2)
    })
  })

  test('renders error page when the fuel detail fetch fails', async () => {
    getFuelDetailMock.mockRejectedValue(new Error('backend down'))
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(getApplicationDetailsMock).not.toHaveBeenCalled()
    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Sorry, there is a problem with the service'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })

  test('renders error page when the application fetch fails', async () => {
    getFuelDetailMock.mockResolvedValue({ data: baseFuel })
    getApplicationDetailsMock.mockRejectedValue(new Error('not found'))
    const h = toolkit()

    await handleFuelApplicationDetailsRequest(
      { params: { fuelId: 'FUEL-1' } },
      h
    )

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Sorry, there is a problem with the service'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })
})
