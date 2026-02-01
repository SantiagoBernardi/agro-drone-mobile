const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'

export type ApiFetchOptions = RequestInit & { token?: string | null }

export async function apiFetch(path: string, options: ApiFetchOptions = {}) {
  const { token, headers, ...rest } = options
  const nextHeaders: Record<string, string> = {
    ...(headers ? (headers as Record<string, string>) : {}),
  }

  if (token) {
    nextHeaders.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${apiUrl}${path}`, {
    ...rest,
    headers: nextHeaders,
  })

  return response
}

export { apiUrl }
