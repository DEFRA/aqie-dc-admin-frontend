import { vi } from 'vitest'

vi.mock('../fuel-record-data.js', () => ({ getFuelRecord: vi.fn() }))
vi.mock('./change-display-status-data.js', () => ({
  saveFuelVisibility: vi.fn()
}))

const { getFuelRecord } = await import('../fuel-record-data.js')
const { saveFuelVisibility } = await import('./change-display-status-data.js')
const { handleGetChangeDisplayStatusPage, handlePostChangeDisplayStatusPage } =
  await import('./controller.js')

const fuelResponse = (overrides = {}) => ({
  success: true,
  data: {
    id: 'FUEL-1',
    name: 'Coalfire Plus',
    isVisibleToPublic: false,
    canTogglePublicVisibility: true,
    ...overrides
  }
})

const createH = () => {
  const response = { code: vi.fn().mockReturnThis() }
  return {
    response,
    view: vi.fn(() => response),
    redirect: vi.fn(() => response)
  }
}

const request = (payload = {}) => ({
  params: { fuelId: 'FUEL-1' },
  payload,
  auth: { credentials: { user: { name: 'Jane', email: 'jane@defra.gov.uk' } } }
})

describe('fuel change display status controller', () => {
  beforeEach(() => vi.clearAllMocks())

  describe('GET', () => {
    test('renders the make live page for a hidden fuel', async () => {
      getFuelRecord.mockResolvedValue(fuelResponse())
      const h = createH()

      await handleGetChangeDisplayStatusPage(request(), h)

      const [template, model] = h.view.mock.calls[0]
      expect(template).toBe('change-display-status/index')
      expect(model.heading).toBe('Make Coalfire Plus live on public list')
      expect(model.description).toBe(
        'This fuel is currently hidden from the public list.'
      )
      expect(model.question).toBe('Should this fuel appear on the public list?')
      expect(model.visibilityItems).toEqual([
        { value: 'true', text: 'Yes' },
        { value: 'false', text: 'No' }
      ])
      expect(model.cancelHref).toBe('/fuel-record/FUEL-1')
      expect(model.formAction).toBe('/fuel-record/FUEL-1/change-display-status')
    })

    test('renders the hide page for a live fuel', async () => {
      getFuelRecord.mockResolvedValue(
        fuelResponse({ name: 'Cosytherm Briquettes', isVisibleToPublic: true })
      )
      const h = createH()

      await handleGetChangeDisplayStatusPage(request(), h)

      const model = h.view.mock.calls[0][1]
      expect(model.heading).toBe('Hide Cosytherm Briquettes from public list')
      expect(model.question).toBe(
        'Should this fuel be hidden from the public list?'
      )
      expect(model.visibilityItems).toEqual([
        { value: 'false', text: 'Yes' },
        { value: 'true', text: 'No' }
      ])
    })

    test('redirects to the record when visibility cannot be toggled', async () => {
      getFuelRecord.mockResolvedValue(
        fuelResponse({ canTogglePublicVisibility: false })
      )
      const h = createH()

      await handleGetChangeDisplayStatusPage(request(), h)

      expect(h.redirect).toHaveBeenCalledWith('/fuel-record/FUEL-1')
    })

    test('renders not found for a missing fuel', async () => {
      const notFound = new Error('not found')
      notFound.status = 404
      getFuelRecord.mockRejectedValue(notFound)
      const h = createH()

      await handleGetChangeDisplayStatusPage(request(), h)

      expect(h.view.mock.calls[0][0]).toBe('error/index')
      expect(h.response.code).toHaveBeenCalledWith(404)
    })

    test('renders the generic error when the backend fails', async () => {
      getFuelRecord.mockRejectedValue(new Error('down'))
      const h = createH()

      await handleGetChangeDisplayStatusPage(request(), h)

      expect(h.response.code).toHaveBeenCalledWith(500)
    })
  })

  describe('POST', () => {
    test('shows the appear error when nothing is selected for a hidden fuel', async () => {
      getFuelRecord.mockResolvedValue(fuelResponse())
      const h = createH()

      await handlePostChangeDisplayStatusPage(request(), h)

      const model = h.view.mock.calls[0][1]
      expect(model.error).toEqual({
        message:
          'Select yes if you want this fuel to appear in the public list',
        href: '#isVisibleToPublic'
      })
      expect(h.response.code).toHaveBeenCalledWith(400)
      expect(saveFuelVisibility).not.toHaveBeenCalled()
    })

    test('shows the hide error when nothing is selected for a live fuel', async () => {
      getFuelRecord.mockResolvedValue(fuelResponse({ isVisibleToPublic: true }))
      const h = createH()

      await handlePostChangeDisplayStatusPage(request(), h)

      expect(h.view.mock.calls[0][1].error.message).toBe(
        'Select yes if you want this fuel to be hidden from the public list'
      )
    })

    test('saves the change and returns to the record', async () => {
      getFuelRecord.mockResolvedValue(fuelResponse())
      const h = createH()

      await handlePostChangeDisplayStatusPage(
        request({ isVisibleToPublic: 'true' }),
        h
      )

      expect(saveFuelVisibility).toHaveBeenCalledWith('FUEL-1', true, {
        name: 'Jane',
        email: 'jane@defra.gov.uk'
      })
      expect(h.redirect).toHaveBeenCalledWith('/fuel-record/FUEL-1')
    })

    test('does not save when the choice keeps the current state', async () => {
      getFuelRecord.mockResolvedValue(fuelResponse())
      const h = createH()

      await handlePostChangeDisplayStatusPage(
        request({ isVisibleToPublic: 'false' }),
        h
      )

      expect(saveFuelVisibility).not.toHaveBeenCalled()
      expect(h.redirect).toHaveBeenCalledWith('/fuel-record/FUEL-1')
    })

    test('redirects to the record when the backend returns 409', async () => {
      getFuelRecord.mockResolvedValue(fuelResponse())
      const conflict = new Error('conflict')
      conflict.status = 409
      saveFuelVisibility.mockRejectedValue(conflict)
      const h = createH()

      await handlePostChangeDisplayStatusPage(
        request({ isVisibleToPublic: 'true' }),
        h
      )

      expect(h.redirect).toHaveBeenCalledWith('/fuel-record/FUEL-1')
    })

    test('renders the generic error when saving fails', async () => {
      getFuelRecord.mockResolvedValue(fuelResponse())
      saveFuelVisibility.mockRejectedValue(new Error('down'))
      const h = createH()

      await handlePostChangeDisplayStatusPage(
        request({ isVisibleToPublic: 'true' }),
        h
      )

      expect(h.response.code).toHaveBeenCalledWith(500)
    })
  })
})
