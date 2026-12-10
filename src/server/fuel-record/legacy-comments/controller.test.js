import { beforeEach, describe, expect, test, vi } from 'vitest'
import { statusCodes } from '../../common/constants/status-codes.js'
import { handleFuelLegacyCommentsRequest } from './controller.js'

const { getFuelRecordMock } = vi.hoisted(() => ({
  getFuelRecordMock: vi.fn()
}))

vi.mock('../fuel-record-data.js', () => ({
  getFuelRecord: getFuelRecordMock
}))

const baseComments = [
  '[05/04/2016 12:16] Data Entry User / Data Entry (Legacy.user@example.com): The first comment.',
  '[08/06/2016 14:45] Data Entry User / Data Entry (Legacy.user@example.com): The second comment.'
]

const baseFuelRecord = {
  id: 'FUEL-1',
  name: 'Welsh Globrite',
  isLegacyRecord: true,
  legacy: { comments: baseComments }
}

function toolkit() {
  const code = vi.fn().mockReturnValue('rendered')
  return {
    view: vi.fn().mockReturnValue({ code }),
    code
  }
}

describe('#handleFuelLegacyCommentsRequest', () => {
  beforeEach(() => {
    getFuelRecordMock.mockReset()
  })

  test('renders with correct heading including fuel name', async () => {
    getFuelRecordMock.mockResolvedValue({ data: baseFuelRecord })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith(
      'fuel-record/legacy-comments/index',
      expect.objectContaining({
        heading: 'Legacy comments on Welsh Globrite',
        pageTitle: 'Legacy comments on Welsh Globrite'
      })
    )
  })

  test('passes all comments to the view model', async () => {
    getFuelRecordMock.mockResolvedValue({ data: baseFuelRecord })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.comments).toHaveLength(2)
  })

  test('passes string comments through unchanged', async () => {
    getFuelRecordMock.mockResolvedValue({ data: baseFuelRecord })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.comments[0]).toBe(
      '[05/04/2016 12:16] Data Entry User / Data Entry (Legacy.user@example.com): The first comment.'
    )
  })

  test('normalizes structured comment objects into formatted strings', async () => {
    getFuelRecordMock.mockResolvedValue({
      data: {
        ...baseFuelRecord,
        legacy: {
          comments: [
            {
              date: '05/04/2016 12:16',
              user: 'Data Entry User',
              role: 'Data Entry',
              email: 'Legacy.user@example.com',
              text: 'The first comment.'
            }
          ]
        }
      }
    })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.comments[0]).toBe(
      '[05/04/2016 12:16] Data Entry User / Data Entry (Legacy.user@example.com): The first comment.'
    )
  })

  test('comments is empty array when response has no legacy data', async () => {
    getFuelRecordMock.mockResolvedValue({
      data: { id: 'FUEL-1', name: 'Welsh Globrite', isLegacyRecord: true }
    })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.comments).toHaveLength(0)
  })

  test('sets correct back link, return href, and breadcrumbs', async () => {
    getFuelRecordMock.mockResolvedValue({ data: baseFuelRecord })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.backLink.href).toBe('/fuel-record/FUEL-1')
    expect(viewModel.returnHref).toBe('/fuel-record/FUEL-1')
    expect(viewModel.breadcrumbs).toEqual([
      { text: 'Home', href: '/manage-certification' },
      { text: 'Fuel records', href: '/fuel-records' },
      { text: 'Welsh Globrite', href: '/fuel-record/FUEL-1' }
    ])
  })

  test('renders not found page when fuel is not a legacy record', async () => {
    getFuelRecordMock.mockResolvedValue({
      data: { ...baseFuelRecord, isLegacyRecord: false }
    })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Legacy comments not found'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.notFound)
  })

  test('renders not found page when backend returns 404', async () => {
    const notFoundError = new Error('not found')
    notFoundError.status = statusCodes.notFound
    getFuelRecordMock.mockRejectedValueOnce(notFoundError)
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Legacy comments not found'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.notFound)
  })

  test('renders error page when the fetch fails', async () => {
    getFuelRecordMock.mockRejectedValueOnce(new Error('backend down'))
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Sorry, there is a problem with the service'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })
})
