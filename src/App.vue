<script lang="ts">
import { defineComponent } from 'vue'
import AppHeader from '@/components/layout/AppHeader.vue'

export default defineComponent({
  name: 'App',
  components: {
    AppHeader,
  },
})
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<style scoped lang="scss">
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding-top: 70px;
}

.app-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 24px;
}

@media (max-width: 960px) {
  .app-main {
    padding: 16px;
  }
}
</style>
