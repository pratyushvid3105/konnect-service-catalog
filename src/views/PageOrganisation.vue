<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'PageOrganisation',
})
</script>

<template>
  <section class="page-organisation">
    <h1>Organisation</h1>
    <p>This section is intentionally left minimal for the exercise.</p>
  </section>
</template>

<style scoped lang="scss">
.page-organisation {
  color: #3c4557;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
}

.page-organisation h1 {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
}

.page-organisation p {
  color: #6f7787;
  font-size: 16px;
  margin: 0;
}
</style>
