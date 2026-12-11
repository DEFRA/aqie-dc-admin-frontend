import { beforeEach, describe, expect, it, vi } from 'vitest'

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
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 }
    })
  })

  it('calls /admin/appliances with default pagination when no arguments are passed', async () => {
    await getApplianceRecords()

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10'
    )
  })

  it('includes keywords as q param in the query string', async () => {
    await getApplianceRecords({ keywords: 'boiler', page: 1, limit: 10 })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=boiler'
    )
  })

  it('strips disallowed characters such as forward slash from keywords', async () => {
    await getApplianceRecords({ keywords: 'L/M 5kW', page: 1, limit: 10 })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=L+M+5kW'
    )
  })

  it('trims leading tab characters from keywords', async () => {
    await getApplianceRecords({
      keywords: '\tI Series 600',
      page: 1,
      limit: 10
    })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=I+Series+600'
    )
  })

  it('collapses multiple whitespace into a single space', async () => {
    await getApplianceRecords({ keywords: 'heat  pump', page: 1, limit: 10 })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10&q=heat+pump'
    )
  })

  it('omits q when keywords sanitises to empty string', async () => {
    await getApplianceRecords({ keywords: '///', page: 1, limit: 10 })

    expect(fetchJsonMock).toHaveBeenCalledWith(
      '/admin/appliances?page=1&limit=10'
    )
  })

  it('includes status filter when filters are provided', async () => {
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
})
