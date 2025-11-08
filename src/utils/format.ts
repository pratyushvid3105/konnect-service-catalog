export function formatLatency(latency: number | undefined | null): string {
  if (latency === undefined || latency === null || Number.isNaN(latency)) {
    return '—'
  }

  return `${latency.toFixed(2)}ms`
}

export function formatPercentage(value: number | undefined | null, fractionDigits = 2): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return '—'
  }

  return `${(value * 100).toFixed(fractionDigits)}%`
}

export function formatRequests(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return '—'
  }

  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}m`
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(0)}k`
  }

  return value.toString()
}

export function formatVersionCount(count: number): string {
  return `${count} ${count === 1 ? 'version' : 'versions'}`
}

export function formatDate(dateIso: string | undefined): string {
  if (!dateIso) {
    return 'Unknown'
  }

  const date = new Date(dateIso)

  if (Number.isNaN(date.getTime())) {
    return 'Unknown'
  }

  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function formatRelativeDays(dateIso: string | undefined): string {
  if (!dateIso) {
    return 'Unknown'
  }

  const timestamp = new Date(dateIso)
  if (Number.isNaN(timestamp.getTime())) {
    return 'Unknown'
  }

  const now = new Date()
  const millisecondsPerDay = 1000 * 60 * 60 * 24
  const diff = Math.max(0, Math.floor((now.getTime() - timestamp.getTime()) / millisecondsPerDay))

  if (diff === 0) {
    return 'Today'
  }

  if (diff === 1) {
    return '1 day ago'
  }

  return `${diff} days ago`
}

