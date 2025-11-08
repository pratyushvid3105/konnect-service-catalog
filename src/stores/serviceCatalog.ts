import { defineStore } from 'pinia'
import { fetchServiceById, fetchServices } from '@/api/services'
import type { ServiceCatalogState, ServiceSummary } from '@/types/service'

const DEFAULT_PAGE_SIZE = 9

export const useServiceCatalogStore = defineStore('serviceCatalog', {
  state: (): ServiceCatalogState => ({
    items: [],
    loading: false,
    errorMessage: null,
    searchQuery: '',
    currentPage: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    lastFetchedQuery: '',
  }),
  getters: {
    totalItems(state): number {
      return state.items.length
    },
    totalPages(state): number {
      return Math.max(1, Math.ceil(state.items.length / state.pageSize))
    },
    paginatedServices(state): ServiceSummary[] {
      const start = (state.currentPage - 1) * state.pageSize
      return state.items.slice(start, start + state.pageSize)
    },
  },
  actions: {
    async loadServices(query?: string): Promise<void> {
      if (this.loading) {
        return
      }

      this.loading = true
      this.errorMessage = null

      const effectiveQuery = query ?? this.searchQuery

      try {
        const services = await fetchServices({ query: effectiveQuery })
        this.items = services
        this.lastFetchedQuery = effectiveQuery ?? ''
        this.ensureValidPage()
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to load services'
        this.errorMessage = message
      } finally {
        this.loading = false
      }
    },
    async getServiceById(id: string): Promise<ServiceSummary | null> {
      const existing = this.items.find((service) => service.id === id)
      if (existing) {
        return existing
      }

      try {
        const service = await fetchServiceById(id)
        return service
      } catch (error) {
        this.errorMessage = error instanceof Error ? error.message : 'Unable to load service details'
        return null
      }
    },
    setPage(page: number): void {
      const nextPage = Math.min(Math.max(page, 1), this.totalPages)
      this.currentPage = nextPage
    },
    setPageSize(size: number): void {
      if (size <= 0) {
        return
      }
      this.pageSize = size
      this.ensureValidPage()
    },
    setSearchQuery(query: string): void {
      this.searchQuery = query
      this.currentPage = 1
    },
    ensureValidPage(): void {
      if (this.currentPage > this.totalPages) {
        this.currentPage = this.totalPages
      }
      if (this.currentPage < 1) {
        this.currentPage = 1
      }
    },
    reset(): void {
      this.items = []
      this.loading = false
      this.errorMessage = null
      this.searchQuery = ''
      this.currentPage = 1
      this.lastFetchedQuery = ''
    },
  },
})

export type ServiceCatalogStore = ReturnType<typeof useServiceCatalogStore>

