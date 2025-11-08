import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useServiceCatalogStore } from '@/stores/serviceCatalog'

const SEARCH_DEBOUNCE_MS = 350

export function useServiceCatalog() {
  const catalogStore = useServiceCatalogStore()
  const { paginatedServices, totalPages, totalItems, loading, errorMessage, currentPage, pageSize } =
    storeToRefs(catalogStore)

  const searchTerm = ref(catalogStore.searchQuery)

  let debounceHandle: ReturnType<typeof setTimeout> | undefined

  function executeSearch(query: string) {
    catalogStore
      .loadServices(query)
      .catch(() => {
        // errors handled inside the store
      })
  }

  watch(
    searchTerm,
    (nextValue, previousValue) => {
      if (nextValue === previousValue && catalogStore.lastFetchedQuery === nextValue) {
        return
      }

      catalogStore.setSearchQuery(nextValue)

      if (debounceHandle) {
        clearTimeout(debounceHandle)
      }

      debounceHandle = setTimeout(() => {
        executeSearch(nextValue)
      }, SEARCH_DEBOUNCE_MS)
    },
  )

  watch(
    () => catalogStore.searchQuery,
    (nextValue) => {
      if (searchTerm.value !== nextValue) {
        searchTerm.value = nextValue
      }
    },
  )

  onMounted(() => {
    if (!catalogStore.items.length) {
      catalogStore.loadServices()
    }
  })

  onBeforeUnmount(() => {
    if (debounceHandle) {
      clearTimeout(debounceHandle)
    }
  })

  return {
    searchTerm,
    paginatedServices,
    totalPages,
    totalItems,
    loading,
    errorMessage,
    currentPage,
    pageSize,
    setPage: catalogStore.setPage,
    setPageSize: catalogStore.setPageSize,
    refresh: () => catalogStore.loadServices(searchTerm.value),
    getServiceById: catalogStore.getServiceById,
  }
}

export default useServiceCatalog

