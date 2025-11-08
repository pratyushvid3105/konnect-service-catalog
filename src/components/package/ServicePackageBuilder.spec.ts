import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ServicePackageBuilder from './ServicePackageBuilder.vue'
import { useServiceCatalogStore } from '@/stores/serviceCatalog'
import { useServicePackageStore } from '@/stores/servicePackages'

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

function mountBuilder() {
  return mount(ServicePackageBuilder, {
    global: {
      stubs: {
        teleport: false,
      },
    },
  })
}

describe('ServicePackageBuilder', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const catalogStore = useServiceCatalogStore()
    catalogStore.items = [
      {
        id: 'svc-1',
        name: 'Checkout API',
        description: 'Handles checkout flows',
        type: 'REST',
        published: true,
        configured: true,
        versions: [],
      },
    ]
    catalogStore.loadServices = vi.fn().mockResolvedValue(undefined)
  })

  it('prevents advancing when required detail fields are missing', async () => {
    const wrapper = mountBuilder()

    await wrapper.get('.package-form__actions-primary button').trigger('click')

    expect((wrapper.vm as any).activeStep).toBe(0)
    expect(wrapper.html()).toContain('Package name is required')
  })

  it('creates a service package after completing all steps', async () => {
    const wrapper = mountBuilder()
    const packageStore = useServicePackageStore()
    const createSpy = vi.spyOn(packageStore, 'createPackage')

    await wrapper.find('#package-name').setValue('Payments Core')
    await wrapper.find('#package-description').setValue('Consolidated services for payments onboarding.')

    await wrapper.get('.package-form__actions-primary button').trigger('click')
    expect((wrapper.vm as any).activeStep).toBe(1)

    const checkbox = wrapper.find('input[type="checkbox"]')
    await checkbox.setValue(true)
    await flushPromises()
    expect((wrapper.vm as any).form.selectedServices).toContain('svc-1')

    await wrapper.get('.package-form__actions-primary button').trigger('click')
    expect((wrapper.vm as any).activeStep).toBe(2)

    await wrapper.find('#owner-name-0').setValue('Katherine Ellis')
    await wrapper.find('#owner-email-0').setValue('katherine@konghq.com')
    await flushPromises()

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.text()).toContain('Service package created')
    expect(createSpy).toHaveBeenCalledTimes(1)
  })
})
