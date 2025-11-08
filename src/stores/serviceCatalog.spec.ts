import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import servicesData from '../../mocks/services'
import { useServiceCatalogStore } from './serviceCatalog'
import type { ServiceSummary } from '@/types/service'

vi.mock('@/api/services', () => ({
  fetchServices: vi.fn(),
  fetchServiceById: vi.fn(),
}))

import { fetchServices, fetchServiceById } from '@/api/services'

const fetchServicesMock = vi.mocked(fetchServices)
const fetchServiceByIdMock = vi.mocked(fetchServiceById)

describe('serviceCatalog store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    fetchServicesMock.mockReset()
    fetchServiceByIdMock.mockReset()
  })

  it('loads services and populates state', async () => {
    fetchServicesMock.mockResolvedValueOnce(servicesData as ServiceSummary[])

    const store = useServiceCatalogStore()

    await store.loadServices()

    expect(fetchServicesMock).toHaveBeenCalledWith({ query: '' })
    expect(store.items).toHaveLength(servicesData.length)
    expect(store.loading).toBe(false)
    expect(store.errorMessage).toBeNull()
    expect(store.paginatedServices.length).toBeLessThanOrEqual(store.pageSize)
  })

  it('records an error when loading fails', async () => {
    fetchServicesMock.mockRejectedValueOnce(new Error('Network error'))

    const store = useServiceCatalogStore()

    await store.loadServices('billing')

    expect(fetchServicesMock).toHaveBeenCalledWith({ query: 'billing' })
    expect(store.errorMessage).toBe('Network error')
    expect(store.items).toHaveLength(0)
  })

  it('enforces pagination bounds', async () => {
    fetchServicesMock.mockResolvedValueOnce(servicesData as ServiceSummary[])

    const store = useServiceCatalogStore()

    await store.loadServices()

    store.setPage(999)
    expect(store.currentPage).toBe(store.totalPages)

    store.setPage(-5)
    expect(store.currentPage).toBe(1)
  })

  it('returns cached service and falls back to API lookup', async () => {
    fetchServicesMock.mockResolvedValueOnce(servicesData as ServiceSummary[])

    const store = useServiceCatalogStore()
    await store.loadServices()

    const first = servicesData[0] as ServiceSummary

    const cached = await store.getServiceById(first.id)
    expect(cached?.id).toBe(first.id)
    expect(fetchServiceByIdMock).not.toHaveBeenCalled()

    fetchServiceByIdMock.mockResolvedValueOnce(first)

    const fromApi = await store.getServiceById('missing-id')
    expect(fetchServiceByIdMock).toHaveBeenCalledWith('missing-id')
    expect(fromApi?.id).toBe(first.id)
  })
})

