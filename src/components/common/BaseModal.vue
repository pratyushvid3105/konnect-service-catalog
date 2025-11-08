<script lang="ts">
import { defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'

export default defineComponent({
  name: 'BaseModal',
  props: {
    title: {
      type: String,
      required: true,
    },
    titleSize: {
      type: Number,
      default: 20,
    },
  },
  emits: ['close'],
  setup(_props, { emit }) {
    const dialog = ref<HTMLElement | null>(null)
    const previousOverflow = ref('')

    onMounted(() => {
      dialog.value?.focus()
      previousOverflow.value = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    })

    onBeforeUnmount(() => {
      document.body.style.overflow = previousOverflow.value
    })

    function handleClose() {
      document.body.style.overflow = previousOverflow.value
      emit('close')
    }

    return {
      dialog,
      handleClose,
    }
  },
})
</script>

<template>
  <Teleport to="body">
    <div class="base-modal__backdrop" @click.self="handleClose">
      <section
        ref="dialog"
        aria-describedby="modal-description"
        aria-labelledby="modal-title"
        class="base-modal"
        role="dialog"
        tabindex="-1"
        @keydown.esc="handleClose"
      >
        <header class="base-modal__header">
          <h2 id="modal-title" :style="{ fontSize: `${titleSize}px` }">
            {{ title }}
          </h2>
        </header>
        <div id="modal-description" class="base-modal__content">
          <slot />
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.base-modal__backdrop {
  align-items: center;
  background: rgba(8, 20, 44, 0.65);
  display: flex;
  inset: 0;
  justify-content: center;
  position: fixed;
  z-index: 40;
}

.base-modal {
  background: white;
  border-radius: 4px;
  box-shadow: 0 20px 48px rgba(15, 40, 80, 0.25);
  display: flex;
  flex-direction: column;
  max-height: 80vh;
  max-width: 830px;
  padding: 32px;
}

.base-modal__header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;

  h2 {
    font-weight: 600;
    margin: 0;
  }
}

.base-modal__content {
  font-size: 15px;
  line-height: 1.6;
  overflow-y: auto;

  p {
    margin: 0 0 12px;
  }
}

@media (max-width: 480px) {
  .base-modal {
    padding: 20px 20px 24px;
  }
}
</style>
