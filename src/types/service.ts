export interface ServiceDeveloper {
  id: string
  name: string
  email: string
  avatar: string
}

export interface ServiceVersion {
  id: string
  name: string
  description: string
  updated_at: string
  developer?: ServiceDeveloper
}

export interface ServiceMetrics {
  latency: number
  uptime: number
  requests: number
  errors: number
}

export interface ServiceSummary {
  id: string
  name: string
  description: string
  type: string
  published: boolean
  configured: boolean
  versions: ServiceVersion[]
  metrics?: ServiceMetrics
}

export interface FetchServicesParams {
  query?: string
}

export interface ServiceCatalogState {
  items: ServiceSummary[]
  loading: boolean
  errorMessage: string | null
  searchQuery: string
  currentPage: number
  pageSize: number
  lastFetchedQuery: string
}

