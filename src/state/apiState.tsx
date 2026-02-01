import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { ApiState, Summary } from '../types'
import { apiFetch } from '../services/apiClient'
import { useAuth } from './auth'

type ApiStateContextValue = {
  apiState: ApiState
  loading: boolean
  refresh: () => Promise<void>
}

const ApiStateContext = createContext<ApiStateContextValue | undefined>(undefined)

const emptyState: ApiState = {
  jobs: [],
  clients: [],
  fields: [],
  services: [],
  pilots: [],
  products: [],
  summary: null,
}

export function ApiStateProvider({ children }: { children: ReactNode }) {
  const { session, companyId } = useAuth()
  const [apiState, setApiState] = useState<ApiState>(emptyState)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    if (!session?.access_token || !companyId) return
    setLoading(true)
    try {
      const [summaryRes, jobsRes, clientsRes, fieldsRes, servicesRes, pilotsRes, productsRes] =
        await Promise.all([
          apiFetch('/reports/summary', { token: session.access_token }),
          apiFetch('/jobs?page=1&limit=5&order_by=created_at&order_dir=desc', {
            token: session.access_token,
          }),
          apiFetch('/clients?page=1&limit=200&order_by=name&order_dir=asc', {
            token: session.access_token,
          }),
          apiFetch('/fields?page=1&limit=200&order_by=name&order_dir=asc', {
            token: session.access_token,
          }),
          apiFetch('/services?page=1&limit=200&order_by=name&order_dir=asc', {
            token: session.access_token,
          }),
          apiFetch('/pilots?page=1&limit=200&order_by=name&order_dir=asc', {
            token: session.access_token,
          }),
          apiFetch('/products?page=1&limit=200&order_by=name&order_dir=asc', {
            token: session.access_token,
          }),
        ])

      const summary = summaryRes.ok ? ((await summaryRes.json()) as Summary) : null
      const jobsData = jobsRes.ok ? await jobsRes.json() : null
      const clientsData = clientsRes.ok ? await clientsRes.json() : null
      const fieldsData = fieldsRes.ok ? await fieldsRes.json() : null
      const servicesData = servicesRes.ok ? await servicesRes.json() : null
      const pilotsData = pilotsRes.ok ? await pilotsRes.json() : null
      const productsData = productsRes.ok ? await productsRes.json() : null

      setApiState((prev) => ({
        ...prev,
        summary: summary ?? prev.summary,
        jobs: jobsData?.data || prev.jobs,
        clients: clientsData?.data || prev.clients,
        fields: fieldsData?.data || prev.fields,
        services: servicesData?.data || prev.services,
        pilots: pilotsData?.data || prev.pilots,
        products: productsData?.data || prev.products,
      }))
    } finally {
      setLoading(false)
    }
  }, [session?.access_token, companyId])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo<ApiStateContextValue>(
    () => ({ apiState, loading, refresh }),
    [apiState, loading, refresh],
  )

  return <ApiStateContext.Provider value={value}>{children}</ApiStateContext.Provider>
}

export function useApiState() {
  const context = useContext(ApiStateContext)
  if (!context) {
    throw new Error('useApiState must be used within ApiStateProvider')
  }
  return context
}
