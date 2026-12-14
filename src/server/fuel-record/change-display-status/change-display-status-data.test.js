import { vi } from 'vitest'

const patchJsonMock = vi.fn()
vi.mock('../../common/api/api.js', () => ({ patchJson: patchJsonMock }))

const { saveFuelVisibility } = await import('./change-display-status-data.js')

describe('#saveFuelVisibility', () => {
  test('patches the fuel visibility endpoint', async () => {
    const reviewedBy = { name: 'Jane', email: 'jane@defra.gov.uk' }
    patchJsonMock.mockResolvedValue({ success: true })

    const result = await saveFuelVisibility('FUEL-1', false, reviewedBy)

    expect(patchJsonMock).toHaveBeenCalledWith('/fuels/FUEL-1/visibility', {
      isVisibleToPublic: false,
      reviewedBy
    })
    expect(result).toEqual({ success: true })
  })
})
