import { beforeEach, describe, expect, test, vi } from 'vitest'

const { fetchJsonMock } = vi.hoisted(() => ({
  fetchJsonMock: vi.fn()
}))

vi.mock('../common/api/api.js', () => ({
  fetchJson: fetchJsonMock
}))

const { getApplianceRecords } = await import('./appliance-records-data.js')

describe('#getApplianceRecords', () => {
  beforeEach(() => {
    fetchJsonMock.mockReset()
    fetchJsonMock.mockResolvedValue({
      data: [],
      pagination: { totalPages: 0, totalItems: 0 }
    })
  })

  test('sends page and limit without q when keywords is empty', async () => {
    await getApplianceRecords({ keywords: '', page: 1, limit: 10 })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10'
    )
  })

  test('sends q param when keywords is provided', async () => {
    await getApplianceRecords({ keywords: 'boiler', page: 1, limit: 10 })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=boiler'
    )
  })

  test('strips disallowed characters from keywords before sending', async () => {
    await getApplianceRecords({
      keywords: 'L/M 5kW',
      page: 1,
      limit: 10
    })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=L+M+5kW'
    )
  })

  test('trims tab characters from keywords', async () => {
    await getApplianceRecords({
      keywords: '\tI Series 600',
      page: 1,
      limit: 10
    })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=I+Series+600'
    )
  })

  test('collapses multiple whitespace into single space', async () => {
    await getApplianceRecords({
      keywords: 'heat  pump',
      page: 1,
      limit: 10
    })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=heat+pump'
    )
  })

  test('sends status filter when filters are provided', async () => {
    await getApplianceRecords({
      keywords: '',
      page: 1,
      limit: 10,
      filters: ['live', 'hidden']
    })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&status=live%2Chidden'
    )
  })

  test('omits q when keywords sanitises to empty', async () => {
    await getApplianceRecords({ keywords: '///', page: 1, limit: 10 })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10'
    )
  })
})
