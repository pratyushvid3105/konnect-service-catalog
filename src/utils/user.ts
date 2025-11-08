export interface AuthenticatedUser {
  id: string
  name: string
  email: string
  avatar?: string
}

const MOCK_USER: AuthenticatedUser = {
  id: 'd416d28b-36d0-4a31-aaeb-0194d5b02a19',
  name: 'Katherine Ellis',
  email: 'katherine.ellis@konnect.io',
}

export function getAuthenticatedUser(): AuthenticatedUser {
  return MOCK_USER
}

