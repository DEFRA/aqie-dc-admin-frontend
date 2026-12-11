import { beforeEach, describe, expect, test, vi } from 'vitest'

const { fetchJsonMock } = vi.hoisted(() => ({
  fetchJsonMock: vi.fn()
}))

vi.mock('../../common/api/api.js', () => ({
  fetchJson: fetchJsonMock
}))

const { getLegacyComments } = await import('./legacy-comments-data.js')

describe('#getLegacyComments', () => {
  beforeEach(() => fetchJsonMock.mockReset())

  test('fetches from /admin/fuels/{fuelId}', async () => {
    fetchJsonMock.mockResolvedValue({ id: 'FUEL-1' })

    const result = await getLegacyComments('FUEL-1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/admin/fuels/FUEL-1')
    expect(result.id).toBe('FUEL-1')
  })

  test('encodes special characters in the fuelId', async () => {
    fetchJsonMock.mockResolvedValue({ id: 'FUEL/1' })

    await getLegacyComments('FUEL/1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/admin/fuels/FUEL%2F1')
  })
})
