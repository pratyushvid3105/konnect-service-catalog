<script lang="ts">
import { computed, defineComponent } from 'vue'
import type { PropType } from 'vue'
import ServiceCard from './ServiceCard.vue'
import ServicePagination from './ServicePagination.vue'
import type { ServiceSummary } from '@/types/service'

export default defineComponent({
  name: 'ServiceCatalog',
  components: {
    ServiceCard,
    ServicePagination,
  },
  props: {
    services: {
      type: Array as PropType<ServiceSummary[]>,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
    errorMessage: {
      type: String as PropType<string | null>,
      default: null,
    },
    currentPage: {
      type: Number,
      required: true,
    },
    pageSize: {
      type: Number,
      required: true,
    },
    totalItems: {
      type: Number,
      required: true,
    },
    totalPages: {
      type: Number,
      required: true,
    },
  },
  emits: ['page-change', 'service-selected', 'retry'],
  setup(props) {
    const showPagination = computed(() => props.totalItems > props.pageSize)
    const hasError = computed(() => Boolean(props.errorMessage))
    const isEmpty = computed(
      () => !props.loading && !props.services.length && !props.errorMessage,
    )
    const skeletonCount = 6

    return {
      hasError,
      isEmpty,
      showPagination,
      skeletonCount,
    }
  },
})
</script>

<template>
  <section class="service-catalog">
    <div class="service-catalog__surface">
      <div
        v-if="hasError"
        class="service-catalog__state"
      >
        <h2>We’re having trouble loading services</h2>
        <p>{{ errorMessage }}</p>
        <button
          type="button"
          @click="$emit('retry')"
        >
          Try again
        </button>
      </div>

      <div
        v-else-if="isEmpty"
        class="service-catalog__state"
      >
        <h2>No services match your search</h2>
        <p>Try adjusting your filters or search terms.</p>
      </div>

      <div
        v-else
        class="service-catalog__grid"
        :class="{ 'service-catalog__grid--loading': loading }"
      >
        <ServiceCard
          v-for="service in services"
          :key="service.id"
          :service="service"
          @select="$emit('service-selected', $event)"
        />
      </div>

      <div
        v-if="!services.length && loading"
        class="service-catalog__grid"
      >
        <div
          v-for="placeholder in skeletonCount"
          :key="placeholder"
          class="f"
        >
          <div
            class="service-catalog__skeleton-line service-catalog__skeleton-line--short"
          />
          <div class="service-catalog__skeleton-line" />
          <div class="service-catalog__skeleton-block" />
        </div>
      </div>
    </div>

    <ServicePagination
      v-if="showPagination"
      :current-page="currentPage"
      :page-size="pageSize"
      :total-items="totalItems"
      :total-pages="totalPages"
      @change="$emit('page-change', $event)"
    />
  </section>
</template>

<style scoped lang="scss">
.service-catalog {
  display: flex;
  flex-direction: column;
}

.service-catalog__surface {
  flex: 1;
  min-height: 0;
}

.service-catalog__grid {
  display: grid;
  gap: 24px;
  grid-auto-rows: 240px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.service-catalog__grid--loading {
  opacity: 0.5;
  pointer-events: none;
}

.service-catalog__state {
  align-items: center;
  background-color: #ffffff;
  border-radius: 32px;
  box-shadow: 0 20px 48px rgba(20, 86, 203, 0.1);
  color: #6f7787;
  display: flex;
  flex-direction: column;
  gap: 12px;
  justify-content: center;
  min-height: 240px;
  padding: 40px 24px;
  text-align: center;

  h2 {
    color: #3c4557;
    font-size: 22px;
    margin: 0;
  }

  button {
    background-color: #1456cb;
    border: none;
    border-radius: 12px;
    color: #ffffff;
    cursor: pointer;
    font-weight: 600;
    padding: 10px 18px;
  }
}

.service-catalog__skeleton {
  animation: pulse 1.4s ease-in-out infinite;
  background-color: #ffffff;
  border-radius: 32px;
  box-shadow: 0 18px 36px rgba(20, 86, 203, 0.06);
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 24px;
}

.service-catalog__skeleton-line {
  background-color: #edf1fb;
  border-radius: 8px;
  height: 12px;
  width: 100%;
}

.service-catalog__skeleton-line--short {
  width: 60%;
}

.service-catalog__skeleton-block {
  background-color: #edf1fb;
  border-radius: 12px;
  height: 60px;
  margin-top: auto;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
}

@media (max-width: 1080px) {
  .service-catalog__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .service-catalog__grid {
    grid-auto-rows: auto;
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
}
</style>
