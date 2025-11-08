export type ServiceVisibility = 'internal' | 'external'

export interface ServicePackageOwner {
  id: string
  name: string
  email: string
}

export interface DraftServicePackage {
  name: string
  description: string
  serviceType: string
  visibility: ServiceVisibility
  runtime: string
  owners: ServicePackageOwner[]
  serviceIds: string[]
  notifyTeam: boolean
  notes?: string
}

export interface ServicePackage extends DraftServicePackage {
  id: string
  createdAt: string
}
