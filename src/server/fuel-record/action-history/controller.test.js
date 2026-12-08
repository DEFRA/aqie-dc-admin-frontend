import { beforeEach, describe, expect, test, vi } from 'vitest'

import { handleActionHistoryRequest } from './controller.js'
import { getFuelActionHistory } from './action-history-data.js'

vi.mock('./action-history-data.js', () => ({
  getFuelActionHistory: vi.fn()
}))

// Midday UTC so the formatted date is the same in every timezone
const history = {
  id: 'FUEL-123',
  name: 'Premium Unleaded',
  actions: [
    {
      id: 'ACT-3',
      description: 'Hidden from public list',
      completedBy: 'System',
      completedAt: '2026-01-24T12:00:00.000Z'
    },
    {
      id: 'ACT-2',
      description: 'Uncertified on behalf of Northern Ireland',
      completedBy: 'Calvin May',
      completedAt: '2026-01-24T11:00:00.000Z'
    },
    {
      id: 'ACT-1',
      description: 'Certified in Wales',
      completedBy: 'Welsh Government',
      completedAt: '2026-01-22T12:00:00.000Z'
    }
  ]
}

function toolkit() {
  return {
    view: vi.fn().mockReturnThis(),
    code: vi.fn().mockReturnThis()
  }
}

const request = { params: { fuelId: 'FUEL-123' } }

describe('fuel action history controller', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('renders the history page with the fuel name in the heading', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history
    })
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    const [template, view] = h.view.mock.calls[0]
    expect(template).toBe('fuel-record/action-history/index')
    expect(view.heading).toBe('Action history for Premium Unleaded')
    expect(view.pageTitle).toBe(view.heading)
  })

  test('builds Action, Completed by and Date cells in the order given', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history
    })
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    const { rows } = h.view.mock.calls[0][1]
    expect(rows).toEqual([
      [
        { text: 'Hidden from public list' },
        { text: 'System' },
        { text: '24 January 2026' }
      ],
      [
        { text: 'Uncertified on behalf of Northern Ireland' },
        { text: 'Calvin May' },
        { text: '24 January 2026' }
      ],
      [
        { text: 'Certified in Wales' },
        { text: 'Welsh Government' },
        { text: '22 January 2026' }
      ]
    ])
  })

  test('links back to the fuel record with an absolute path', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history
    })
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    const view = h.view.mock.calls[0][1]
    expect(view.returnHref).toBe('/fuel-record/FUEL-123')
    expect(view.backLink).toEqual({ href: '/fuel-record/FUEL-123' })
  })

  test('uses the shared fuel record breadcrumbs', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history
    })
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    const view = h.view.mock.calls[0][1]
    expect(view.breadcrumbs).toEqual([
      { text: 'Home', href: '/manage-certification' },
      { text: 'Fuel records', href: '/fuel-records' },
      { text: history.name, href: '/fuel-record/FUEL-123' }
    ])
  })

  test('treats a response without pagination as a single page', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history
    })
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    const view = h.view.mock.calls[0][1]
    expect(view.hasPagination).toBe(false)
    expect(view.previous).toBeNull()
    expect(view.next).toBeNull()
  })

  test('encodes the fuel id in the return link', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history
    })
    const h = toolkit()

    await handleActionHistoryRequest({ params: { fuelId: 'F B' } }, h)

    expect(h.view.mock.calls[0][1].returnHref).toBe('/fuel-record/F%20B')
  })

  test('has no rows when nothing has been recorded', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: { ...history, actions: [] }
    })
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    expect(h.view.mock.calls[0][1].rows).toEqual([])
  })

  test('requests the page from the query and builds the pager from pagination', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history,
      pagination: { page: 2, limit: 10, total: 25, totalPages: 3 }
    })
    const h = toolkit()

    await handleActionHistoryRequest(
      { params: { fuelId: 'FUEL-123' }, query: { page: 2 } },
      h
    )

    expect(getFuelActionHistory).toHaveBeenCalledWith('FUEL-123', 2)
    const view = h.view.mock.calls[0][1]
    expect(view.hasPagination).toBe(true)
    expect(view.previous.href).toBe(
      '/fuel-record/FUEL-123/action-history?page=1'
    )
    expect(view.next.href).toBe('/fuel-record/FUEL-123/action-history?page=3')
    expect(view.paginationItems).toHaveLength(3)
  })

  test('defaults to page 1 and hides the pager for a single page', async () => {
    getFuelActionHistory.mockResolvedValue({
      success: true,
      data: history,
      pagination: { page: 1, limit: 10, total: 3, totalPages: 1 }
    })
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    expect(getFuelActionHistory).toHaveBeenCalledWith('FUEL-123', 1)
    expect(h.view.mock.calls[0][1].hasPagination).toBe(false)
  })

  test('renders a not-found page when the fuel does not exist', async () => {
    getFuelActionHistory.mockRejectedValue(
      Object.assign(new Error('Backend GET failed: 404'), { status: 404 })
    )
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Fuel not found'
    })
    expect(h.code).toHaveBeenCalledWith(404)
  })

  test('renders the generic error page when the backend fails', async () => {
    getFuelActionHistory.mockRejectedValue(
      Object.assign(new Error('Backend GET failed: 500'), { status: 500 })
    )
    const h = toolkit()

    await handleActionHistoryRequest(request, h)

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: 'Sorry, there is a problem with the service'
    })
    expect(h.code).toHaveBeenCalledWith(500)
  })
})
