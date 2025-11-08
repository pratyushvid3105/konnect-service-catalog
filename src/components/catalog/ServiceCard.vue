<script lang="ts">
import { computed, defineComponent } from 'vue'
import type { PropType } from 'vue'
import type { ServiceSummary } from '@/types/service'
import {
  formatLatency,
  formatPercentage,
  formatRequests,
  formatVersionCount,
} from '@/utils/format'
import { getServiceDevelopers, getServiceStatus } from '@/utils/service'

interface MetricDisplay {
  label: string
  value: string
  variant: 'primary' | 'muted'
}

export default defineComponent({
  name: 'ServiceCard',
  props: {
    service: {
      type: Object as PropType<ServiceSummary>,
      required: true,
    },
  },
  emits: ['select'],
  setup(props, { emit }) {
    const status = computed(() => getServiceStatus(props.service))
    const description = computed(
      () => props.service.description || 'No description provided',
    )
    const hasVersions = computed(() => props.service.versions.length > 0)
    const versionLabel = computed(() =>
      formatVersionCount(props.service.versions.length),
    )

    const metrics = computed<MetricDisplay[]>(() => {
      const metricsData = props.service.metrics
      if (!metricsData) {
        return []
      }

      return [
        {
          label: 'Latency',
          value: formatLatency(metricsData.latency),
          variant: 'primary',
        },
        {
          label: 'Uptime',
          value: formatPercentage(metricsData.uptime),
          variant: 'primary',
        },
        {
          label: 'Requests',
          value: formatRequests(metricsData.requests),
          variant: 'primary',
        },
        {
          label: 'Errors',
          value: formatPercentage(metricsData.errors),
          variant: 'muted',
        },
      ]
    })

    const serviceDevelopers = computed(() =>
      getServiceDevelopers(props.service),
    )

    const visibleAvatars = computed(() => serviceDevelopers.value.slice(0, 2))
    const extraAvatarsCount = computed(() =>
      Math.max(serviceDevelopers.value.length - 2, 0),
    )

    const handleSelect = () => {
      emit('select', props.service.id)
    }

    const requestsErrors = computed(() => {
      const m = props.service.metrics
      if (!m) return null
      return {
        left: { label: 'requests', value: formatRequests(m.requests) },
        right: { label: 'errors', value: formatPercentage(m.errors) },
      }
    })

    return {
      description,
      extraAvatarsCount,
      handleSelect,
      hasVersions,
      metrics,
      status,
      versionLabel,
      visibleAvatars,
      requestsErrors,
    }
  },
})
</script>

<template>
  <article
    :aria-label="`View details for ${service.name}`"
    class="service-card"
    role="button"
    tabindex="0"
    @click="handleSelect"
    @keydown.enter.prevent="handleSelect"
    @keydown.space.prevent="handleSelect"
  >
    <header class="service-card__header">
      <div class="service-card__status">
        <img
          alt=""
          aria-hidden="true"
          :src="status.icon"
        >
        <span>{{ status.label }}</span>
      </div>
      <span
        v-if="hasVersions"
        class="service-card__versions"
      >
        {{ versionLabel }}
      </span>
    </header>

    <div class="service-card__body">
      <h3 class="service-card__title">
        {{ service.name }}
      </h3>
      <p class="service-card__description">
        {{ description }}
      </p>
    </div>

    <footer class="service-card__footer">
      <div
        v-if="service.configured && metrics.length"
        class="service-card__footer-content"
      >
        <div class="service-card__metrics">
          <div
            v-if="metrics[0]"
            class="service-card__metric"
          >
            <span
              aria-hidden="true"
              class="service-card__metric-dot service-card__metric-dot--primary"
            />
            <span class="service-card__metric-value">{{
              metrics[0].value
            }}</span>
            <span class="service-card__metric-label">{{
              metrics[0].label
            }}</span>
          </div>

          <div
            v-if="metrics[1]"
            class="service-card__metric"
          >
            <span
              aria-hidden="true"
              class="service-card__metric-dot service-card__metric-dot--primary"
            />
            <span class="service-card__metric-value">{{
              metrics[1].value
            }}</span>
            <span class="service-card__metric-label">{{
              metrics[1].label
            }}</span>
          </div>

          <div
            v-if="requestsErrors"
            class="service-card__metric"
          >
            <span
              aria-hidden="true"
              class="service-card__metric-dot service-card__metric-dot--primary"
            />
            <span class="service-card__metric-value">{{
              requestsErrors.left.value
            }}</span>
            <span class="service-card__metric-label">{{
              requestsErrors.left.label
            }}</span>
            <span
              aria-hidden="true"
              class="service-card__metric-sep"
            >·</span>
            <span class="service-card__metric-value">{{
              requestsErrors.right.value
            }}</span>
            <span class="service-card__metric-label">{{
              requestsErrors.right.label
            }}</span>
          </div>
        </div>

        <div
          v-if="visibleAvatars.length"
          class="service-card__avatars"
        >
          <div
            v-for="avatar in visibleAvatars"
            :key="avatar.id"
            class="service-card__avatar"
            :title="avatar.name"
          >
            <img
              v-if="avatar.avatar"
              :alt="`${avatar.name} avatar`"
              :src="avatar.avatar"
            >
            <span v-else>{{ avatar.initials }}</span>
          </div>
          <span
            v-if="extraAvatarsCount"
            class="service-card__avatar service-card__avatar--extra"
          >
            +{{ extraAvatarsCount }}
          </span>
        </div>
      </div>
      <div
        v-else
        class="service-card__placeholder"
      >
        <span
          aria-hidden="true"
          class="service-card__placeholder-dot"
        />
        <span>Not configured with runtime yet</span>
      </div>
    </footer>
  </article>
</template>

<style scoped lang="scss">
.service-card {
  background-color: #ffffff;
  border: 1px solid #e7ebf5;
  border-radius: 5px;
  box-shadow: 0 18px 36px rgba(20, 86, 203, 0.06);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 232px;
  padding: 24px;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
  width: 100%;
}

.service-card:hover,
.service-card:focus-visible {
  box-shadow: 0 22px 44px rgba(20, 86, 203, 0.16);
  outline: none;
  transform: translateY(-2px);
}

.service-card__header {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.service-card__status {
  align-items: center;
  color: #3c4557;
  column-gap: 8px;
  display: inline-flex;
  font-size: 14px;
  font-weight: 500;

  img {
    height: 18px;
    width: 18px;
  }
}

.service-card__versions {
  align-items: center;
  background-color: #f2f6fe;
  border-radius: 100px;
  color: #5888db;
  display: inline-flex;
  font-size: 14px;
  font-weight: 600;
  height: 33px;
  padding: 8px 16px 9px;
}

.service-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
}

.service-card__title {
  color: #3c4557;
  font-size: 20px;
  font-weight: 600;
  line-height: 24px;
  margin: 0;
}

.service-card__description {
  color: #707888;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  margin: 0;
}

.service-card__footer {
  margin-top: auto;
}

.service-card__footer-content {
  align-items: flex-end;
  display: flex;
  gap: 20px;
  justify-content: space-between;
}

.service-card__metrics {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.service-card__metric {
  align-items: center;
  display: flex;
  font-size: 14px;
  gap: 6px;
  line-height: 18px;
}

.service-card__metric-dot {
  border-radius: 50%;
  height: 8px;
  width: 8px;
}

.service-card__metric-dot--primary {
  background-color: #42d782;
}

.service-card__metric-value {
  color: #3c4557;
  font-weight: 600;
}

.service-card__metric-label {
  color: #707888;
  font-weight: 500;
  text-transform: lowercase;
}

.service-card__metric-sep {
  color: #707888;
  font-weight: 700;
  line-height: 1;
}

.service-card__avatars {
  align-items: center;
  display: flex;
  flex-direction: row-reverse;
}

.service-card__avatar {
  align-items: center;
  border-radius: 50%;
  display: flex;
  height: 36px;
  justify-content: center;
  margin-left: -10px;
  overflow: hidden;
  width: 36px;
  z-index: 0;

  img {
    height: 100%;
    object-fit: cover;
    width: 100%;
  }
}

.service-card__avatar--extra {
  background-color: #f1f1f8;
  color: #777d8a;
  font-size: 12px;
  font-weight: 600;
  height: 36px;
  letter-spacing: 2px;
  line-height: 24px;
  width: 36px;
  z-index: 1;
}

.service-card__placeholder {
  align-items: center;
  color: #707888;
  display: flex;
  font-size: 12px;
  font-weight: 600;
  gap: 10px;
  letter-spacing: 0px;
  line-height: 16px;
}

.service-card__placeholder-dot {
  background-color: #707888;
  border-radius: 50%;
  height: 10px;
  width: 10px;
}

@media (max-width: 1100px) {
  .service-card__metrics {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .service-card {
    height: auto;
  }

  .service-card__footer-content {
    align-items: flex-start;
    flex-direction: column;
    row-gap: 12px;
  }

  .service-card__avatars {
    padding-left: 0;
  }
}
</style>
