import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ServiceCard from './ServiceCard.vue'
import servicesData from '../../../mocks/services'
import type { ServiceSummary } from '@/types/service'

function cloneService(service: ServiceSummary): ServiceSummary {
  return JSON.parse(JSON.stringify(service))
}

describe('ServiceCard', () => {
  it('renders metrics and avatars for a configured, published service', () => {
    const service = cloneService(servicesData[0])

    const wrapper = mount(ServiceCard, {
      props: {
        service,
      },
    })

    expect(wrapper.find('.service-card__status').text()).toContain('Published to portal')
    expect(wrapper.text()).toContain('Latency')
    expect(wrapper.text()).toContain('requests')
    expect(wrapper.findAll('.service-card__avatar').length).toBeGreaterThan(0)
  })

  it('emits a select event when activated', async () => {
    const service = cloneService(servicesData[0])

    const wrapper = mount(ServiceCard, {
      props: {
        service,
      },
    })

    await wrapper.trigger('click')

    expect(wrapper.emitted('select')).toBeTruthy()
    expect(wrapper.emitted('select')?.[0]).toEqual([service.id])
  })

  it('shows placeholder content when service is not configured', () => {
    const service: ServiceSummary = {
      id: 'example-id',
      name: 'Sandbox API',
      description: 'Internal API still in development',
      type: 'REST',
      published: false,
      configured: false,
      versions: [],
    }

    const wrapper = mount(ServiceCard, {
      props: {
        service,
      },
    })

    expect(wrapper.text()).toContain('Not configured with runtime yet')
    expect(wrapper.text()).not.toContain('Latency')
  })
})

