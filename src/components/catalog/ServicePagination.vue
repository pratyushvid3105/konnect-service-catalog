<script lang="ts">
import { computed, defineComponent } from 'vue'

export default defineComponent({
  name: 'ServicePagination',
  props: {
    currentPage: {
      type: Number,
      required: true,
    },
    totalPages: {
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
  },
  emits: ['change'],
  setup(props, { emit }) {
    const isFirstPage = computed(() => props.currentPage <= 1)
    const isLastPage = computed(() => props.currentPage >= props.totalPages)

    const rangeStart = computed(() => {
      if (!props.totalItems) {
        return 0
      }

      return (props.currentPage - 1) * props.pageSize + 1
    })

    const rangeEnd = computed(() => {
      if (!props.totalItems) {
        return 0
      }

      return Math.min(props.currentPage * props.pageSize, props.totalItems)
    })

    function changePage(page: number) {
      if (page === props.currentPage) {
        return
      }

      if (page < 1 || page > props.totalPages) {
        return
      }

      emit('change', page)
    }

    return {
      changePage,
      isFirstPage,
      isLastPage,
      rangeEnd,
      rangeStart,
    }
  },
})
</script>

<template>
  <nav
    v-if="totalItems"
    aria-label="Service catalog"
    class="service-pagination"
  >
    <button
      class="service-pagination__arrow"
      :class="{ 'service-pagination__arrow--disabled': isFirstPage }"
      :disabled="isFirstPage"
      type="button"
      @click="changePage(currentPage - 1)"
    >
      <svg
        height="8"
        viewBox="0 0 15 8"
        width="15"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 3.79688L3.79688 0V3.14648H14.0977V4.44727H3.79688V7.59375L0 3.79688Z"
        />
      </svg>
    </button>
    <span class="service-pagination__summary">
      {{ rangeStart }} to {{ rangeEnd }} of {{ totalItems }} services
    </span>
    <button
      class="service-pagination__arrow"
      :class="{ 'service-pagination__arrow--disabled': isLastPage }"
      :disabled="isLastPage"
      type="button"
      @click="changePage(currentPage + 1)"
    >
      <svg
        height="8"
        viewBox="0 0 15 8"
        width="15"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14.0977 3.79688L10.3008 0V3.14648H0V4.44727H10.3008V7.59375L14.0977 3.79688Z"
        />
      </svg>
    </button>
  </nav>
</template>

<style scoped lang="scss">
.service-pagination {
  align-items: center;
  color: #3c4557;
  column-gap: 24px;
  display: flex;
  font-size: 14px;
  font-weight: 500;
  justify-content: center;
  margin-top: 15px;
}

.service-pagination__summary {
  color: #3c4557;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  min-width: 220px;
  text-align: center;
}

.service-pagination__arrow {
  align-items: center;
  background-color: transparent;
  border: 1px solid #a6c6ff;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  height: 44px;
  justify-content: center;
  transition: border-color 0.2s ease, background-color 0.2s ease;
  width: 44px;

  svg {
    height: 8px;
    width: 15px;

    path {
      fill: #1456cb;
    }
  }
}

.service-pagination__arrow:hover:not(:disabled) {
  background-color: rgba(166, 198, 255, 0.12);
  border-color: #1456cb;
}

.service-pagination__arrow:focus-visible {
  outline: 2px solid #1456cb;
  outline-offset: 2px;
}

.service-pagination__arrow--disabled,
.service-pagination__arrow:disabled {
  border-color: #e0e5f0;
  cursor: not-allowed;
  opacity: 1;

  svg path {
    fill: #b9becb;
  }
}

@media (max-width: 600px) {
  .service-pagination {
    flex-wrap: wrap;
    row-gap: 12px;
  }
}
</style>
