import { beforeEach, describe, expect, test, vi } from 'vitest'
import { statusCodes } from '../../common/constants/status-codes.js'
import { handleFuelDetailsRequest } from './controller.js'

const { getFuelRecordMock } = vi.hoisted(() => ({
  getFuelRecordMock: vi.fn()
}))

vi.mock('../fuel-record-data.js', () => ({
  getFuelRecord: getFuelRecordMock
}))

const fuel = {
  id: '7756-0307',
  name: 'Cosytherm Briquettes',
  isLegacyRecord: false,
  supplierType: 'Manufacture',
  additionalBrandNames: [],
  fuelDescription: {
    appearance: null,
    weight: null,
    composition: null,
    sulphurContent: null
  },
  manufacturingProcess: null,
  hasQualityControlSystem: null
}

function toolkit() {
  const code = vi.fn().mockReturnValue('rendered')
  return { view: vi.fn().mockReturnValue({ code }), code }
}

describe('#handleFuelDetailsRequest', () => {
  beforeEach(() => {
    getFuelRecordMock.mockReset()
  })

  test('renders the fuel details page with rows and return link', async () => {
    getFuelRecordMock.mockResolvedValue({ data: fuel })
    const h = toolkit()

    await handleFuelDetailsRequest({ params: { fuelId: fuel.id } }, h)

    const [template, model] = h.view.mock.calls[0]
    expect(template).toBe('fuel-record/fuel-details/index')
    expect(model.heading).toBe('Fuel details')
    expect(model.summaryRows[0].key.text).toBe('Fuel ID')
    expect(model.returnHref).toBe('/fuel-record/7756-0307')
    expect(model.returnToRecord).toBe('Return to record')
    expect(model.breadcrumbs[2].text).toBe('Cosytherm Briquettes')
  })

  test('renders not found when the fuel does not exist', async () => {
    const error = new Error('not found')
    error.status = statusCodes.notFound
    getFuelRecordMock.mockRejectedValue(error)
    const h = toolkit()

    await handleFuelDetailsRequest({ params: { fuelId: 'X' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Fuel record not found'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.notFound)
  })

  test('renders the generic error when the backend fails', async () => {
    getFuelRecordMock.mockRejectedValue(new Error('down'))
    const h = toolkit()

    await handleFuelDetailsRequest({ params: { fuelId: 'X' } }, h)

    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })
})
