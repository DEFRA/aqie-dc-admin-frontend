import { beforeEach, describe, expect, test, vi } from 'vitest'

const { fetchJsonMock } = vi.hoisted(() => ({
  fetchJsonMock: vi.fn()
}))

vi.mock('../../common/api/api.js', () => ({
  fetchJson: fetchJsonMock
}))

const { getFuelForTestResults } = await import('./test-results-data.js')

describe('#getFuelForTestResults', () => {
  beforeEach(() => fetchJsonMock.mockReset())

  test('fetches from /admin/fuels/{fuelId}', async () => {
    fetchJsonMock.mockResolvedValue({ data: { name: 'Cosytherm Briquettes' } })

    const result = await getFuelForTestResults('FUEL-1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/admin/fuels/FUEL-1')
    expect(result.data.name).toBe('Cosytherm Briquettes')
  })

  test('encodes special characters in the fuelId', async () => {
    fetchJsonMock.mockResolvedValue({ data: {} })

    await getFuelForTestResults('FUEL/1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/admin/fuels/FUEL%2F1')
  })

  test('propagates errors from fetchJson', async () => {
    fetchJsonMock.mockRejectedValueOnce(new Error('backend down'))

    await expect(getFuelForTestResults('FUEL-1')).rejects.toThrow(
      'backend down'
    )
  })
})
