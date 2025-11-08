import type { FetchServicesParams, ServiceSummary } from '@/types/service'
import httpClient from './httpClient'

export async function fetchServices({ query }: FetchServicesParams = {}): Promise<ServiceSummary[]> {
  const params = query?.trim().length ? { q: query.trim() } : undefined
  const { data } = await httpClient.get<ServiceSummary[]>('/services', { params })
  return data
}

export async function fetchServiceById(id: string): Promise<ServiceSummary> {
  const { data } = await httpClient.get<ServiceSummary[]>('/services', {
    params: { q: id },
  })

  const match = data.find((service) => service.id === id)

  if (!match) {
    throw new Error('Requested service could not be found')
  }

  return match
}

