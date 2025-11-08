<script lang="ts">
import { defineComponent } from 'vue'
import type { PropType } from 'vue'
import type { ServicePackageOwner } from '@/types/service-package'

interface SummaryService {
  id: string
  name: string
  type: string
}

export default defineComponent({
  name: 'PackageSummaryCard',
  props: {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    serviceType: {
      type: String,
      required: true,
    },
    visibility: {
      type: String,
      required: true,
    },
    runtime: {
      type: String,
      required: true,
    },
    owners: {
      type: Array as PropType<ServicePackageOwner[]>,
      required: true,
    },
    services: {
      type: Array as PropType<SummaryService[]>,
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
  },
})
</script>

<template>
  <aside
    aria-label="Package summary"
    class="package-summary"
  >
    <h2 class="package-summary__title">
      Live preview
    </h2>
    <p class="package-summary__subtitle">
      Review how your service package will appear once published.
    </p>

    <section class="package-summary__section">
      <h3>Package details</h3>
      <dl>
        <div>
          <dt>Name</dt>
          <dd>{{ name }}</dd>
        </div>
        <div>
          <dt>Type</dt>
          <dd>{{ serviceType }}</dd>
        </div>
        <div>
          <dt>Visibility</dt>
          <dd>{{ visibility }}</dd>
        </div>
        <div>
          <dt>Runtime</dt>
          <dd>{{ runtime }}</dd>
        </div>
      </dl>
      <p class="package-summary__description">
        {{ description }}
      </p>
    </section>

    <section class="package-summary__section">
      <h3>Owners</h3>
      <ul>
        <li
          v-for="owner in owners"
          :key="owner.id"
        >
          <span class="package-summary__owner-name">{{ owner.name }}</span>
          <span class="package-summary__owner-email">{{ owner.email }}</span>
        </li>
      </ul>
    </section>

    <section class="package-summary__section">
      <h3>
        Included services ({{ services.length }})
      </h3>
      <ul class="package-summary__services">
        <li
          v-for="service in services"
          :key="service.id"
        >
          <span class="package-summary__service-name">{{ service.name }}</span>
          <span class="package-summary__service-type">{{ service.type }}</span>
        </li>
      </ul>
      <p
        v-if="!services.length"
        class="package-summary__empty"
      >
        No services selected yet.
      </p>
    </section>

    <section
      v-if="notes"
      class="package-summary__section"
    >
      <h3>Notes</h3>
      <p>
        {{ notes }}
      </p>
    </section>
  </aside>
</template>

<style scoped lang="scss">
.package-summary {
  background: #f8f9fc;
  border-radius: 20px;
  color: #3c4557;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
}

.package-summary__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
  margin: 0;
}

.package-summary__subtitle {
  color: #6f7787;
  font-size: 13px;
  line-height: 20px;
  margin: 0;
}

.package-summary__section {
  background: #ffffff;
  border-radius: 16px;
  padding: 18px 20px;

  h3 {
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.08em;
    margin: 0 0 12px;
    text-transform: uppercase;
  }

  dl {
    display: grid;
    gap: 10px;
    grid-template-columns: auto 1fr;
    margin: 0 0 16px;

    div {
      display: contents;
    }

    dt {
      color: #6f7787;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    dd {
      font-size: 14px;
      font-weight: 500;
      margin: 0;
    }
  }
}

.package-summary__description {
  color: #6f7787;
  font-size: 14px;
  line-height: 21px;
  margin: 0;
}

.package-summary__owner-name {
  display: block;
  font-size: 14px;
  font-weight: 600;
}

.package-summary__owner-email {
  color: #6f7787;
  font-size: 12px;
}

.package-summary__services {
  display: flex;
  flex-direction: column;
  gap: 12px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.package-summary__service-name {
  display: block;
  font-weight: 600;
}

.package-summary__service-type {
  color: #6f7787;
  font-size: 12px;
}

.package-summary__empty {
  color: #6f7787;
  font-size: 13px;
  font-style: italic;
  margin: 8px 0 0;
}

@media (max-width: 900px) {
  .package-summary {
    border-radius: 16px;
  }
}
</style>
