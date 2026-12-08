import { beforeEach, describe, expect, test, vi } from 'vitest'

const { fetchJsonMock } = vi.hoisted(() => ({
  fetchJsonMock: vi.fn()
}))

vi.mock('../../common/api/api.js', () => ({
  fetchJson: fetchJsonMock
}))

const { getFuelDetail, getApplicationDetails } =
  await import('./application-details-data.js')

describe('#getFuelDetail', () => {
  beforeEach(() => fetchJsonMock.mockReset())

  test('fetches from /fuels/{fuelId}', async () => {
    fetchJsonMock.mockResolvedValue({ data: { id: 'FUEL-1' } })

    const result = await getFuelDetail('FUEL-1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/fuels/FUEL-1')
    expect(result.data.id).toBe('FUEL-1')
  })

  test('encodes special characters in the fuelId', async () => {
    fetchJsonMock.mockResolvedValue({ data: { id: 'FUEL/1' } })

    await getFuelDetail('FUEL/1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/fuels/FUEL%2F1')
  })

  test('propagates errors from fetchJson', async () => {
    fetchJsonMock.mockRejectedValueOnce(new Error('backend down'))

    await expect(getFuelDetail('FUEL-1')).rejects.toThrow('backend down')
  })
})

describe('#getApplicationDetails', () => {
  beforeEach(() => fetchJsonMock.mockReset())

  test('fetches from /applications/{applicationId}', async () => {
    fetchJsonMock.mockResolvedValue({ id: 'app-1' })

    const result = await getApplicationDetails('app-1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/applications/app-1')
    expect(result.id).toBe('app-1')
  })

  test('encodes special characters in the applicationId', async () => {
    fetchJsonMock.mockResolvedValue({ id: 'app/1' })

    await getApplicationDetails('app/1')

    expect(fetchJsonMock).toHaveBeenCalledWith('/applications/app%2F1')
  })

  test('propagates errors from fetchJson', async () => {
    fetchJsonMock.mockRejectedValueOnce(new Error('not found'))

    await expect(getApplicationDetails('app-1')).rejects.toThrow('not found')
  })
})
