import { beforeEach, describe, expect, test, vi } from 'vitest'

import { getFuelActionHistory } from './action-history-data.js'
import { fetchJson } from '../../common/api/api.js'

vi.mock('../../common/api/api.js', () => ({
  fetchJson: vi.fn()
}))

describe('getFuelActionHistory', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('fetches the admin action history endpoint', async () => {
    fetchJson.mockResolvedValue({ success: true, data: {} })

    await getFuelActionHistory('FUEL-1')

    expect(fetchJson).toHaveBeenCalledWith(
      '/api/admin/fuels/FUEL-1/action-history?page=1'
    )
  })

  test('requests the given page', async () => {
    fetchJson.mockResolvedValue({ success: true, data: {} })

    await getFuelActionHistory('FUEL-1', 3)

    expect(fetchJson).toHaveBeenCalledWith(
      '/api/admin/fuels/FUEL-1/action-history?page=3'
    )
  })

  test('encodes the fuel id', async () => {
    fetchJson.mockResolvedValue({ success: true, data: {} })

    await getFuelActionHistory('FUEL/1 2')

    expect(fetchJson).toHaveBeenCalledWith(
      '/api/admin/fuels/FUEL%2F1%202/action-history?page=1'
    )
  })

  test('returns the backend response unchanged', async () => {
    const response = { success: true, data: { id: 'FUEL-1', actions: [] } }
    fetchJson.mockResolvedValue(response)

    await expect(getFuelActionHistory('FUEL-1')).resolves.toBe(response)
  })
})
