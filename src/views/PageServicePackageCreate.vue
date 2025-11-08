<script lang="ts">
import { defineComponent } from 'vue'
import ServicePackageBuilder from '@/components/package/ServicePackageBuilder.vue'

export default defineComponent({
  name: 'PageServicePackageCreate',
  components: {
    ServicePackageBuilder,
  },
})
</script>

<template>
  <section class="package-create">
    <header class="package-create__header">
      <h1>Create service package</h1>
      <p>
        Bundle related services together so consumers can discover, onboard, and
        monitor them as a cohesive offering.
      </p>
    </header>
    <ServicePackageBuilder />
  </section>
</template>

<style scoped lang="scss">
.package-create {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px 16px 40px;
}

.package-create__header {
  max-width: 720px;

  h1 {
    color: #3c4557;
    font-size: 32px;
    font-weight: 600;
    margin: 0 0 12px;
  }

  p {
    color: #6f7787;
    font-size: 16px;
    line-height: 24px;
    margin: 0;
  }
}

@media (max-width: 900px) {
  .package-create__header h1 {
    font-size: 28px;
  }
}
</style>
