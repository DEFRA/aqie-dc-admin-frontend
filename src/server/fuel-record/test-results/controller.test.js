import { beforeEach, describe, expect, test, vi } from 'vitest'
import { statusCodes } from '../../common/constants/status-codes.js'
import { handleFuelTestResultsRequest, buildSummaryRows } from './controller.js'

const { getFuelForTestResultsMock } = vi.hoisted(() => ({
  getFuelForTestResultsMock: vi.fn()
}))

vi.mock('./test-results-data.js', () => ({
  getFuelForTestResults: getFuelForTestResultsMock
}))

vi.mock('../../common/helpers/logging/logger.js', () => ({
  createLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn()
  })
}))

const baseFuel = {
  name: 'Cosytherm Briquettes',
  hasTestResults: true,
  testResults: {
    smokeEmission: 3,
    sulphurContent: 2
  }
}

function toolkit() {
  const code = vi.fn().mockReturnValue('rendered')
  return {
    view: vi.fn().mockReturnValue({ code }),
    redirect: vi.fn().mockReturnValue('redirected'),
    code
  }
}

describe('#buildSummaryRows', () => {
  test('formats smoke emission with "grams per hour" for plural values', () => {
    const rows = buildSummaryRows({ smokeEmission: 3, sulphurContent: 2 })
    const smoke = rows.find((r) => r.key.text === 'Smoke emission measurement')
    expect(smoke.value.text).toBe('3 grams per hour')
  })

  test('formats smoke emission with "gram per hour" for a value of 1', () => {
    const rows = buildSummaryRows({ smokeEmission: 1, sulphurContent: 2 })
    const smoke = rows.find((r) => r.key.text === 'Smoke emission measurement')
    expect(smoke.value.text).toBe('1 gram per hour')
  })

  test('formats sulphur content with "% of total dry weight" unit', () => {
    const rows = buildSummaryRows({ smokeEmission: 3, sulphurContent: 2 })
    const sulphur = rows.find((r) => r.key.text === 'Sulphur content')
    expect(sulphur.value.text).toBe('2 % of total dry weight')
  })

  test('shows "Not provided" when smokeEmission is null', () => {
    const rows = buildSummaryRows({ smokeEmission: null, sulphurContent: 2 })
    expect(
      rows.find((r) => r.key.text === 'Smoke emission measurement').value.text
    ).toBe('Not provided')
  })

  test('shows "Not provided" when sulphurContent is null', () => {
    const rows = buildSummaryRows({ smokeEmission: 3, sulphurContent: null })
    expect(rows.find((r) => r.key.text === 'Sulphur content').value.text).toBe(
      'Not provided'
    )
  })

  test('shows "Not provided" for all fields when testResults is absent', () => {
    const rows = buildSummaryRows(undefined)
    expect(rows.every((r) => r.value.text === 'Not provided')).toBe(true)
  })

  test('returns 2 rows', () => {
    expect(
      buildSummaryRows({ smokeEmission: 3, sulphurContent: 2 })
    ).toHaveLength(2)
  })
})

describe('#handleFuelTestResultsRequest', () => {
  beforeEach(() => getFuelForTestResultsMock.mockReset())

  test('fetches the technical review by fuelId', async () => {
    getFuelForTestResultsMock.mockResolvedValue({ data: baseFuel })
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(getFuelForTestResultsMock).toHaveBeenCalledWith('FUEL-1')
  })

  test('renders the view with correct page title and heading', async () => {
    getFuelForTestResultsMock.mockResolvedValue({ data: baseFuel })
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith(
      'fuel-record/test-results/index',
      expect.objectContaining({
        pageTitle: 'Test results for Cosytherm Briquettes',
        heading: 'Test results for Cosytherm Briquettes'
      })
    )
  })

  test('builds 2 summary rows from testResults', async () => {
    getFuelForTestResultsMock.mockResolvedValue({ data: baseFuel })
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.summaryRows).toHaveLength(2)
    expect(viewModel.summaryRows[0].value.text).toBe('3 grams per hour')
    expect(viewModel.summaryRows[1].value.text).toBe('2 % of total dry weight')
  })

  test('sets back link and return href to the fuel record', async () => {
    getFuelForTestResultsMock.mockResolvedValue({ data: baseFuel })
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.backLink.href).toBe('/fuel-record/FUEL-1')
    expect(viewModel.returnHref).toBe('/fuel-record/FUEL-1')
  })

  test('builds breadcrumbs with fuel name and record href', async () => {
    getFuelForTestResultsMock.mockResolvedValue({ data: baseFuel })
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.breadcrumbs).toEqual([
      { text: 'Home', href: '/manage-certification' },
      { text: 'Fuel records', href: '/fuel-records' },
      { text: 'Cosytherm Briquettes', href: '/fuel-record/FUEL-1' }
    ])
  })

  test('redirects to fuel record when hasTestResults is false', async () => {
    getFuelForTestResultsMock.mockResolvedValue({
      data: { ...baseFuel, hasTestResults: false }
    })
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.redirect).toHaveBeenCalledWith('/fuel-record/FUEL-1')
    expect(h.view).not.toHaveBeenCalled()
  })

  test('redirects to fuel record when hasTestResults is absent', async () => {
    getFuelForTestResultsMock.mockResolvedValue({
      data: { ...baseFuel, hasTestResults: undefined }
    })
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.redirect).toHaveBeenCalledWith('/fuel-record/FUEL-1')
    expect(h.view).not.toHaveBeenCalled()
  })

  test('renders error page when technical review fetch fails', async () => {
    getFuelForTestResultsMock.mockRejectedValueOnce(new Error('backend down'))
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Sorry, there is a problem with the service'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })

  test('renders not found page when backend returns 404', async () => {
    const notFoundError = new Error('not found')
    notFoundError.status = statusCodes.notFound
    getFuelForTestResultsMock.mockRejectedValueOnce(notFoundError)
    const h = toolkit()

    await handleFuelTestResultsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Fuel test results not found'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.notFound)
  })
})
