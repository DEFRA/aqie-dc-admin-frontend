import { beforeEach, describe, expect, test, vi } from 'vitest'
import { statusCodes } from '../../common/constants/status-codes.js'
import { handleFuelLegacyCommentsRequest } from './controller.js'

const { getFuelTechnicalReviewMock, getLegacyCommentsMock } = vi.hoisted(
  () => ({
    getFuelTechnicalReviewMock: vi.fn(),
    getLegacyCommentsMock: vi.fn()
  })
)

vi.mock('../../common/services/common-fuel-service.js', () => ({
  getFuelTechnicalReview: getFuelTechnicalReviewMock
}))

vi.mock('./legacy-comments-data.js', () => ({
  getLegacyComments: getLegacyCommentsMock
}))

const baseFuel = {
  id: 'FUEL-1',
  name: 'Welsh Globrite'
}

const baseComments = [
  '[05/04/2016 12:16] Data Entry User / Data Entry (Legacy.user@example.com): The first comment.',
  '[08/06/2016 14:45] Data Entry User / Data Entry (Legacy.user@example.com): The second comment.'
]

function toolkit() {
  const code = vi.fn().mockReturnValue('rendered')
  return {
    view: vi.fn().mockReturnValue({ code }),
    code
  }
}

describe('#handleFuelLegacyCommentsRequest', () => {
  beforeEach(() => {
    getFuelTechnicalReviewMock.mockReset()
    getLegacyCommentsMock.mockReset()
  })

  test('renders with correct heading including fuel name', async () => {
    getFuelTechnicalReviewMock.mockResolvedValue({ data: baseFuel })
    getLegacyCommentsMock.mockResolvedValue({
      success: true,
      data: { id: 'FUEL-1', legacy: { comments: baseComments } }
    })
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
    getFuelTechnicalReviewMock.mockResolvedValue({ data: baseFuel })
    getLegacyCommentsMock.mockResolvedValue({
      success: true,
      data: { id: 'FUEL-1', legacy: { comments: baseComments } }
    })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.comments).toHaveLength(2)
  })

  test('passes string comments through unchanged', async () => {
    getFuelTechnicalReviewMock.mockResolvedValue({ data: baseFuel })
    getLegacyCommentsMock.mockResolvedValue({
      success: true,
      data: { id: 'FUEL-1', legacy: { comments: baseComments } }
    })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.comments[0]).toBe(
      '[05/04/2016 12:16] Data Entry User / Data Entry (Legacy.user@example.com): The first comment.'
    )
  })

  test('normalizes structured comment objects into formatted strings', async () => {
    getFuelTechnicalReviewMock.mockResolvedValue({ data: baseFuel })
    getLegacyCommentsMock.mockResolvedValue({
      success: true,
      data: {
        id: 'FUEL-1',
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
    getFuelTechnicalReviewMock.mockResolvedValue({ data: baseFuel })
    getLegacyCommentsMock.mockResolvedValue({
      success: true,
      data: { id: 'FUEL-1' }
    })
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    const [, viewModel] = h.view.mock.calls[0]
    expect(viewModel.comments).toHaveLength(0)
  })

  test('sets correct back link, return href, and breadcrumbs', async () => {
    getFuelTechnicalReviewMock.mockResolvedValue({ data: baseFuel })
    getLegacyCommentsMock.mockResolvedValue({
      success: true,
      data: { id: 'FUEL-1', legacy: { comments: baseComments } }
    })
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

  test('renders error page when the technical review fetch fails', async () => {
    getFuelTechnicalReviewMock.mockRejectedValueOnce(new Error('backend down'))
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Sorry, there is a problem with the service'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })

  test('renders error page when the comments fetch fails', async () => {
    getFuelTechnicalReviewMock.mockResolvedValue({ data: baseFuel })
    getLegacyCommentsMock.mockRejectedValueOnce(new Error('not found'))
    const h = toolkit()

    await handleFuelLegacyCommentsRequest({ params: { fuelId: 'FUEL-1' } }, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Sorry, there is a problem with the service'
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })
})
