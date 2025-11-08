import type { ServiceSummary } from '@/types/service'
import TickIcon from '@/assets/icons/tick.svg'
import ProgressIcon from '@/assets/icons/progress.svg'
import CrossIcon from '@/assets/icons/cross.svg'

export interface ServiceStatus {
  icon: string
  label: string
}

export function getServiceStatus(service: ServiceSummary): ServiceStatus {
  if (service.configured && service.published) {
    return {
      icon: TickIcon,
      label: 'Published to portal',
    }
  }

  if (service.configured && !service.published) {
    return {
      icon: CrossIcon,
      label: 'Unpublished',
    }
  }

  return {
    icon: ProgressIcon,
    label: 'In progress',
  }
}

export interface ServiceDeveloperSummary {
  id: string
  name: string
  avatar?: string
  email?: string
  initials: string
}

export function getServiceDevelopers(
  service: ServiceSummary,
): ServiceDeveloperSummary[] {
  const unique = new Map<string, ServiceDeveloperSummary>()

  service.versions.forEach((version) => {
    const developer = version.developer
    if (!developer) {
      return
    }

    if (!unique.has(developer.id)) {
      unique.set(developer.id, {
        id: developer.id,
        name: developer.name,
        avatar: developer.avatar,
        email: developer.email,
        initials: getDeveloperInitials(developer.name),
      })
    }
  })

  return Array.from(unique.values())
}

export function getDeveloperInitials(name: string): string {
  if (!name) {
    return ''
  }

  const parts = name.trim().split(' ').filter(Boolean)

  if (!parts.length) {
    return ''
  }

  const [first, second] = parts

  if (parts.length === 1) {
    return first.charAt(0).toUpperCase()
  }

  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase()
}
