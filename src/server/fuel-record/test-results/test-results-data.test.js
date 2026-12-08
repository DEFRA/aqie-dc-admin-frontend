import { beforeEach, describe, expect, test, vi } from 'vitest'

const { fetchJsonMock } = vi.hoisted(() => ({
  fetchJsonMock: vi.fn()
}))

vi.mock('../../common/api/api.js', () => ({
  fetchJson: fetchJsonMock
}))

const { getFuelTechnicalReview } = await import('./test-results-data.js')

describe('#getFuelTechnicalReview', () => {
  beforeEach(() => fetchJsonMock.mockReset())

  test('fetches from /fuels/{fuelId}/technical-review', async () => {
    fetchJsonMock.mockResolvedValue({ data: { name: 'Cosytherm Briquettes' } })

    const result = await getFuelTechnicalReview('FUEL-1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/fuels/FUEL-1/technical-review')
    expect(result.data.name).toBe('Cosytherm Briquettes')
  })

  test('encodes special characters in the fuelId', async () => {
    fetchJsonMock.mockResolvedValue({ data: {} })

    await getFuelTechnicalReview('FUEL/1')

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/fuels/FUEL%2F1/technical-review'
    )
  })

  test('propagates errors from fetchJson', async () => {
    fetchJsonMock.mockRejectedValueOnce(new Error('backend down'))

    await expect(getFuelTechnicalReview('FUEL-1')).rejects.toThrow(
      'backend down'
    )
  })
})
