<script lang="ts">
import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import ServiceCatalog from '@/components/catalog/ServiceCatalog.vue'
import ServiceVersionsModal from '@/components/catalog/ServiceVersionsModal.vue'
import { useServiceCatalog } from '@/composables/useServiceCatalog'
import type { ServiceSummary } from '@/types/service'
import SearchIcon from '@/assets/icons/icn-search.svg'
import PlusIcon from '@/assets/icons/plus.svg'

export default defineComponent({
  name: 'PageHome',
  components: {
    ServiceCatalog,
    ServiceVersionsModal,
  },
  setup() {
    const router = useRouter()
    const catalog = useServiceCatalog()
    const {
      searchTerm,
      paginatedServices,
      loading,
      errorMessage,
      totalPages,
      totalItems,
      currentPage,
      pageSize,
      refresh,
      getServiceById,
    } = catalog

    const selectedService = ref<ServiceSummary | null>(null)

    const handlePageChange = (page: number) => {
      catalog.setPage(page)
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }

    const handleServiceSelected = async (serviceId: string) => {
      const service = await getServiceById(serviceId)
      if (!service || !service.versions.length) {
        return
      }
      selectedService.value = service
    }

    const handleSearchSubmit = () => {
      refresh()
    }

    const closeVersionsModal = () => {
      selectedService.value = null
    }

    const navigateToPackageBuilder = () => {
      router.push({ name: 'service-package-create' }).catch(() => {})
    }

    return {
      closeVersionsModal,
      currentPage,
      errorMessage,
      handlePageChange,
      handleSearchSubmit,
      handleServiceSelected,
      loading,
      navigateToPackageBuilder,
      paginatedServices,
      pageSize,
      plusIcon: PlusIcon,
      refresh,
      searchIcon: SearchIcon,
      searchTerm,
      selectedService,
      totalItems,
      totalPages,
    }
  },
})
</script>

<template>
  <section class="page-home">
    <header class="page-home__header">
      <div class="page-home__title-group">
        <h1 class="page-home__title">
          Service Hub
        </h1>
        <p class="page-home__subtitle">
          Organize services, manage and track versioning and API service
          documentation.
          <a
            href="https://konghq.com/products/kong-konnect"
            rel="noreferrer"
            target="_blank"
          >
            Learn more
          </a>
        </p>
      </div>
      <form
        class="page-home__controls"
        @submit.prevent="handleSearchSubmit"
      >
        <label
          class="sr-only"
          for="catalog-search"
        >
          Search services
        </label>
        <div class="page-home__search">
          <img
            alt=""
            aria-hidden="true"
            class="page-home__search-icon"
            :src="searchIcon"
          >
          <input
            id="catalog-search"
            v-model="searchTerm"
            autocomplete="off"
            class="page-home__search-input"
            name="search"
            placeholder="Search"
            type="search"
          >
        </div>
        <button
          class="page-home__create"
          type="button"
          @click="navigateToPackageBuilder"
        >
          <img
            alt=""
            aria-hidden="true"
            :src="plusIcon"
          >
          <span>Service Package</span>
        </button>
      </form>
    </header>

    <ServiceCatalog
      class="page-home__catalog"
      :current-page="currentPage"
      :error-message="errorMessage"
      :loading="loading"
      :page-size="pageSize"
      :services="paginatedServices"
      :total-items="totalItems"
      :total-pages="totalPages"
      @page-change="handlePageChange"
      @retry="refresh"
      @service-selected="handleServiceSelected"
    />

    <ServiceVersionsModal
      v-if="selectedService"
      :service="selectedService"
      @close="closeVersionsModal"
    />
  </section>
</template>

<style scoped lang="scss">
.page-home {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
  padding-bottom: 24px;
  width: 100%;
}

.page-home__header {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: space-between;
}

.page-home__title {
  color: #3c4557;
  font-size: 32px;
  font-weight: 600;
  line-height: 36px;
  margin: 0 0 8px;
}

.page-home__subtitle {
  color: #3c4557;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
  margin: 0;

  a {
    color: #1456cb;
    font-weight: 600;
    text-decoration: none;
  }
}

.page-home__controls {
  align-items: center;
  display: flex;
  gap: 16px;
}

.page-home__search {
  align-items: center;
  background-color: #ffffff;
  border: 1px solid #d6dae5;
  border-radius: 4px;
  display: flex;
  gap: 10px;
  height: 44px;
  padding: 10px 10px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  width: 209px;
}

.page-home__search:focus-within {
  border-color: #1456cb;
  box-shadow: 0 0 0 3px rgba(20, 86, 203, 0.16);
}

.page-home__search-icon {
  height: 20px;
  width: 20px;
}

.page-home__search-input {
  background-color: transparent;
  border: none;
  color: #6f7787;
  flex: 1;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 24px;
  outline: none;
  padding: 0;
}

.page-home__search-input::placeholder {
  color: #6f7787;
  font-weight: 400;
}

.page-home__create {
  align-items: center;
  background-color: #07a88d;
  border: none;
  border-radius: 100px;
  color: #ffffff;
  cursor: pointer;
  display: flex;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 600;
  gap: 8px;
  height: 44px;
  justify-content: center;
  line-height: 20px;
  padding: 12px 24px 12px 16px;
  transition: background-color 0.2s ease, transform 0.2s ease;
  width: 197px;

  img {
    height: 16px;
    width: 16px;
  }
}

.page-home__create:hover {
  background-color: #059a7f;
}

.page-home__catalog {
  flex: 1;
  min-height: 0;
}

@media (max-width: 900px) {
  .page-home__title {
    font-size: 28px;
  }

  .page-home__search {
    width: 220px;
  }
}

@media (max-width: 640px) {
  .page-home__header {
    gap: 20px;
  }

  .page-home__controls {
    flex: 1 1 auto;
    justify-content: space-between;
  }

  .page-home__search {
    flex: 1 1 auto;
    min-width: 0;
  }

  .page-home__create {
    flex: 0 0 auto;
  }
}
</style>
