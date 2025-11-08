import { defineStore } from 'pinia'
import type { DraftServicePackage, ServicePackage } from '@/types/service-package'

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `pkg_${Math.random().toString(36).slice(2, 10)}`
}

export const useServicePackageStore = defineStore('servicePackages', {
  state: () => ({
    packages: [] as ServicePackage[],
  }),
  getters: {
    packageCount(state): number {
      return state.packages.length
    },
  },
  actions: {
    createPackage(payload: DraftServicePackage): ServicePackage {
      const servicePackage: ServicePackage = {
        ...payload,
        id: createId(),
        createdAt: new Date().toISOString(),
      }

      this.packages.unshift(servicePackage)
      return servicePackage
    },
  },
})
