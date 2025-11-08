<script lang="ts">
import { computed, defineComponent } from 'vue'

export interface PackageStep {
  id: string
  title: string
  description?: string
}

export default defineComponent({
  name: 'PackageStepIndicator',
  props: {
    steps: {
      type: Array as () => PackageStep[],
      required: true,
    },
    currentStep: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    const items = computed(() =>
      props.steps.map((step, index) => ({
        ...step,
        index,
        state:
          index < props.currentStep
            ? 'complete'
            : index === props.currentStep
              ? 'current'
              : 'upcoming',
      })),
    )

    return {
      items,
    }
  },
})
</script>

<template>
  <ol
    class="step-indicator"
    role="list"
  >
    <li
      v-for="step in items"
      :key="step.id"
      :class="['step-indicator__item', `step-indicator__item--${step.state}`]"
      role="listitem"
    >
      <span class="step-indicator__marker">{{ step.index + 1 }}</span>
      <div class="step-indicator__meta">
        <span class="step-indicator__title">{{ step.title }}</span>
        <span
          v-if="step.description"
          class="step-indicator__description"
        >
          {{ step.description }}
        </span>
      </div>
    </li>
  </ol>
</template>

<style scoped lang="scss">
.step-indicator {
  display: flex;
  flex-direction: column;
  gap: 20px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.step-indicator__item {
  align-items: flex-start;
  display: grid;
  gap: 12px;
  grid-template-columns: auto 1fr;
}

.step-indicator__marker {
  align-items: center;
  border: 2px solid #d6dae5;
  border-radius: 50%;
  color: #6f7787;
  display: inline-flex;
  font-size: 14px;
  font-weight: 600;
  height: 32px;
  justify-content: center;
  width: 32px;
}

.step-indicator__meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.step-indicator__title {
  color: #3c4557;
  font-size: 15px;
  font-weight: 600;
}

.step-indicator__description {
  color: #6f7787;
  font-size: 13px;
  line-height: 18px;
}

.step-indicator__item--complete .step-indicator__marker {
  background-color: rgba(20, 86, 203, 0.12);
  border-color: #1456cb;
  color: #1456cb;
}

.step-indicator__item--current .step-indicator__marker {
  border-color: #1456cb;
  color: #1456cb;
}

.step-indicator__item--current .step-indicator__title {
  color: #1456cb;
}
</style>
