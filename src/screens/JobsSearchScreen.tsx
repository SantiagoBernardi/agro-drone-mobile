import { StyleSheet, Text, View } from 'react-native'
import { useEffect, useState } from 'react'
import { BottomNav, Card, DateField, EmptyState, FilterDropdown, PageHeader, PageLayout, Screen, SearchInput, Touchable } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import { apiFetch } from '../services/apiClient'
import type { Job } from '../types'
import { Calendar, CreditCard, FileCheck, ListFilter, MapPinned, Plane, Receipt, Search, Tractor, User } from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'

export function JobsSearchScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const { session } = useAuth()
  const { apiState } = useApiState()
  const [filters, setFilters] = useState({
    query: '',
    status: '',
    billing: '',
    client_id: '',
    field_id: '',
    service_id: '',
    from: '',
    to: '',
  })
  const [jobs, setJobs] = useState<Job[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalResults, setTotalResults] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trackWidthByJobId, setTrackWidthByJobId] = useState<Record<string, number>>({})
  const [openFilter, setOpenFilter] = useState<
    'status' | 'billing' | 'client' | 'field' | 'service' | null
  >(null)
  const [paymentsByJobId, setPaymentsByJobId] = useState<Record<string, boolean>>({})

  const filteredFields = filters.client_id
    ? apiState.fields.filter((field) => field.client_id === filters.client_id)
    : apiState.fields

  const fetchJobs = async (override?: typeof filters, pageOverride?: number) => {
    if (!session?.access_token) return
    const active = override ?? filters
    const activePage = pageOverride ?? page
    setLoading(true)
    setError(null)
    const params = new URLSearchParams()
    params.set('page', String(activePage))
    params.set('limit', '20')
    params.set('order_by', 'created_at')
    params.set('order_dir', 'desc')
    if (active.status) params.set('status', active.status)
    if (active.billing) params.set('billing', active.billing)
    if (active.client_id) params.set('client_id', active.client_id)
    if (active.field_id) params.set('field_id', active.field_id)
    if (active.service_id) params.set('service_id', active.service_id)
    if (active.from) params.set('from', active.from)
    if (active.to) params.set('to', active.to)
    if (active.query.trim()) params.set('query', active.query.trim())

    const res = await apiFetch(`/jobs?${params.toString()}`, { token: session.access_token })
    if (!res.ok) {
      const message = await res.text()
      setError(message || 'No se pudo buscar')
      setLoading(false)
      return
    }
    const data = await res.json()
    setJobs(data.data || [])
    const nextTotalPages =
      data.total_pages || (data.total ? Math.max(1, Math.ceil(data.total / 20)) : 1)
    setTotalPages(nextTotalPages)
    setTotalResults(typeof data.total === 'number' ? data.total : null)
    setPage(activePage)
    setLoading(false)
  }

  useEffect(() => {
    fetchJobs(filters, 1)
  }, [])

  useEffect(() => {
    const next: Record<string, boolean> = {}
    jobs.forEach((job) => {
      next[job.id] = Boolean(job.paid_date)
    })
    setPaymentsByJobId(next)
  }, [jobs])

  const statusLabel =
    filters.status === 'planned'
      ? 'Planificado'
      : filters.status === 'in_progress'
        ? 'En progreso'
        : filters.status === 'done'
          ? 'Finalizado'
          : 'Todos'
  const clientLabel = filters.client_id
    ? apiState.clients.find((client) => client.id === filters.client_id)?.name || 'Cliente'
    : 'Todos los clientes'
  const fieldLabel = filters.field_id
    ? filteredFields.find((field) => field.id === filters.field_id)?.name || 'Campo'
    : 'Todos los campos'
  const serviceLabel = filters.service_id
    ? apiState.services.find((service) => service.id === filters.service_id)?.name || 'Servicio'
    : 'Todos'
  const billingLabel =
    filters.billing === 'paid'
      ? 'Pagados'
      : filters.billing === 'invoiced'
        ? 'Facturados'
        : 'Todos'

  const toggleFilter = (key: 'status' | 'billing' | 'client' | 'field' | 'service') => {
    setOpenFilter((prev) => (prev === key ? null : key))
  }

  return (
    <Screen
      footer={<BottomNav active="search" />}
      contentStyle={styles.screenContent}
      header={<PageHeader />}
    >
      <PageLayout>
        <View style={styles.filters}>
          <SearchInput
            value={filters.query}
            onChange={(value) => setFilters((prev) => ({ ...prev, query: value }))}
            placeholder="Notas o clima..."
            icon={<Search size={18} color={theme.colors.muted} />}
          />

          <View style={styles.formList}>
            <FilterDropdown
              label="Estado"
              valueLabel={statusLabel}
              icon={<ListFilter size={18} color={theme.colors.muted} />}
              open={openFilter === 'status'}
              onToggle={() => toggleFilter('status')}
              options={[
                { value: 'planned', label: 'Planificado' },
                { value: 'in_progress', label: 'En progreso' },
                { value: 'done', label: 'Finalizado' },
              ]}
              value={filters.status}
              onSelect={(value) =>
                setFilters((prev) => ({ ...prev, status: value, billing: '' }))
              }
              emptyLabel="Todos"
            />
            {filters.status ? (
              <>
                <View style={styles.divider} />
                <FilterDropdown
                  label="Facturacion"
                  valueLabel={billingLabel}
                  icon={<Receipt size={18} color={theme.colors.muted} />}
                  open={openFilter === 'billing'}
                  onToggle={() => toggleFilter('billing')}
                  options={[
                    { value: 'invoiced', label: 'Facturados' },
                    { value: 'paid', label: 'Pagados' },
                  ]}
                  value={filters.billing}
                  onSelect={(value) => setFilters((prev) => ({ ...prev, billing: value }))}
                  emptyLabel="Todos"
                />
              </>
            ) : null}
            <View style={styles.divider} />
            <FilterDropdown
              label="Cliente"
              valueLabel={clientLabel}
              icon={<User size={18} color={theme.colors.muted} />}
              open={openFilter === 'client'}
              onToggle={() => toggleFilter('client')}
              options={apiState.clients.map((client) => ({ label: client.name, value: client.id }))}
              value={filters.client_id}
              onSelect={(value) =>
                setFilters((prev) => ({ ...prev, client_id: value, field_id: '' }))
              }
              emptyLabel="Todos"
            />
            {filters.client_id ? (
              <>
                <View style={styles.divider} />
                <FilterDropdown
                  label="Campo"
                  valueLabel={fieldLabel}
                  icon={<MapPinned size={18} color={theme.colors.muted} />}
                  open={openFilter === 'field'}
                  onToggle={() => toggleFilter('field')}
                  options={filteredFields.map((field) => ({ label: field.name, value: field.id }))}
                  value={filters.field_id}
                  onSelect={(value) => setFilters((prev) => ({ ...prev, field_id: value }))}
                  emptyLabel="Todos"
                />
              </>
            ) : null}
            <View style={styles.divider} />
            <FilterDropdown
              label="Servicio"
              valueLabel={serviceLabel}
              icon={<Tractor size={18} color={theme.colors.muted} />}
              open={openFilter === 'service'}
              onToggle={() => toggleFilter('service')}
              options={apiState.services.map((service) => ({ label: service.name, value: service.id }))}
              value={filters.service_id}
              onSelect={(value) => setFilters((prev) => ({ ...prev, service_id: value }))}
              emptyLabel="Todos"
            />
          </View>

          <View style={styles.dateRow}>
            <View style={styles.dateField}>
              <DateField
                label="Desde"
                value={filters.from}
                onChange={(value) => setFilters((prev) => ({ ...prev, from: value }))}
                icon={<Calendar size={16} color={theme.colors.muted} />}
              />
            </View>
            <View style={styles.dateField}>
              <DateField
                label="Hasta"
                value={filters.to}
                onChange={(value) => setFilters((prev) => ({ ...prev, to: value }))}
                icon={<Calendar size={16} color={theme.colors.muted} />}
              />
            </View>
          </View>

          <Touchable style={styles.searchButton} onPress={() => fetchJobs(filters, 1)}>
            <Search size={14} color="#FFFFFF" />
            <Text style={styles.searchButtonText}>
              {loading ? 'Buscando...' : 'Buscar trabajos'}
            </Text>
          </Touchable>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        <View style={styles.resultsHeader}>
          <View>
            <Text style={styles.resultsTitle}>Resultados</Text>
            <Text style={styles.resultsMeta}>
              Pagina {page} de {totalPages}
              {totalResults != null ? ` · ${totalResults} resultados` : ''}
            </Text>
          </View>
          <View style={styles.pageButtons}>
            <Touchable
              style={[styles.pageButton, (page <= 1 || loading) ? styles.pageButtonDisabled : null]}
              disabled={page <= 1 || loading}
              onPress={() => fetchJobs(filters, Math.max(1, page - 1))}
            >
              <Text style={styles.pageButtonText}>Anterior</Text>
            </Touchable>
            <Touchable
              style={[styles.pageButton, (page >= totalPages || loading) ? styles.pageButtonDisabled : null]}
              disabled={page >= totalPages || loading}
              onPress={() => fetchJobs(filters, Math.min(totalPages, page + 1))}
            >
              <Text style={styles.pageButtonText}>Siguiente</Text>
            </Touchable>
          </View>
        </View>

        {jobs.length === 0 && !loading ? <EmptyState message="Sin resultados" /> : null}
        {jobs.map((job) => {
          const field = apiState.fields.find((item) => item.id === job.field_id)
          const client = apiState.clients.find((item) => item.id === job.client_id)
          const service = apiState.services.find((item) => item.id === job.service_id)
          const statusIndex =
            job.status === 'done' ? 2 : job.status === 'in_progress' ? 1 : 0
          const statusLeft = statusIndex === 0 ? 0 : statusIndex === 1 ? 0.5 : 1
          const trackWidth = trackWidthByJobId[job.id] ?? 0
          const thumbOffset = trackWidth ? trackWidth * statusLeft - 16 : 0
          const statusWidth = `${statusLeft * 100}%`
          const jobDateValue =
            job.status === 'done'
              ? job.done_date
              : job.status === 'in_progress'
                ? job.last_run_date
                : null
          const isPaid = Boolean(paymentsByJobId[job.id])
          const invoiceLabel = job.invoiced ? 'Facturado' : 'Factura'
          const paymentLabel = isPaid ? 'Pagado' : 'Pago'
          return (
            <Card key={job.id} style={styles.jobCard}>
              <View
                style={styles.statusTrack}
                onLayout={(event) => {
                  const width = event.nativeEvent.layout.width
                  setTrackWidthByJobId((prev) =>
                    prev[job.id] === width ? prev : { ...prev, [job.id]: width },
                  )
                }}
              >
                <LinearGradient
                  colors={[theme.colors.brand, '#49d79a']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.statusFill, { width: statusWidth }]}
                />
              </View>
              <View style={[styles.statusThumb, { left: thumbOffset }]}>
                <View style={styles.statusThumbInner}>
                  <Plane size={14} color={theme.colors.brand} />
                </View>
              </View>
              <View style={styles.jobBody}>
                <View style={styles.jobRow}>
                  <View style={styles.jobInfo}>
                    <Text style={styles.jobTitle}>{client?.name || 'Cliente sin nombre'}</Text>
                    <Text style={styles.jobSub}>
                      {field?.name || 'Campo sin nombre'}
                      {job.title ? ` · ${job.title}` : ''}
                    </Text>
                    {service ? <Text style={styles.jobSub}>{service.name}</Text> : null}
                  </View>
                  <View style={styles.jobMeta}>
                    <Text style={styles.jobHectares}>{job.hectares_done} ha</Text>
                    {jobDateValue ? (
                      <Text style={styles.jobDate}>
                        {new Date(jobDateValue).toLocaleDateString()}
                      </Text>
                    ) : null}
                  </View>
                </View>
                <View style={styles.jobFooter}>
                  <View style={[styles.jobBadge, job.invoiced ? styles.jobBadgeActive : null]}>
                    <FileCheck size={14} color={job.invoiced ? theme.colors.brand : theme.colors.muted} />
                    <Text style={[styles.jobBadgeText, job.invoiced ? styles.jobBadgeTextActive : null]}>
                      {invoiceLabel}
                    </Text>
                  </View>
                  <View style={[styles.jobBadge, isPaid ? styles.jobBadgeActive : null]}>
                    <CreditCard size={14} color={isPaid ? theme.colors.brand : theme.colors.muted} />
                    <Text style={[styles.jobBadgeText, isPaid ? styles.jobBadgeTextActive : null]}>
                      {paymentLabel}
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          )
        })}
      </PageLayout>
    </Screen>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    screenContent: {
      paddingBottom: 140,
    },
    filters: {
      gap: 16,
    },
    formList: {
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      overflow: 'hidden',
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.border,
    },
    dateRow: {
      flexDirection: 'row',
      gap: 12,
    },
    dateField: {
      flex: 1,
    },
    searchButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.colors.brand,
      paddingVertical: 12,
      borderRadius: 999,
      shadowColor: 'rgba(31, 176, 107, 0.22)',
      shadowOpacity: 1,
      shadowRadius: 17,
      shadowOffset: { width: 0, height: 18 },
    },
    searchButtonText: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: '#FFFFFF',
    },
    error: {
      fontSize: theme.font.sizeXs,
      fontFamily: theme.font.familyBase,
      color: theme.colors.danger,
    },
    resultsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginTop: 8,
    },
    resultsTitle: {
      fontSize: 11,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 2,
      color: theme.colors.muted,
    },
    resultsMeta: {
      fontSize: 12,
      fontFamily: theme.font.familyBase,
      color: theme.colors.muted,
    },
    pageButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    pageButton: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 999,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    pageButtonDisabled: {
      opacity: 0.5,
    },
    pageButtonText: {
      fontSize: 12,
      fontFamily: theme.font.familyBase,
      color: theme.colors.muted,
    },
    jobCard: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 20,
      paddingTop: 24,
      gap: 12,
      borderTopLeftRadius: theme.radius.lg - 4,
      borderTopRightRadius: theme.radius.lg - 4,
    },
    statusTrack: {
      height: 6,
      borderTopLeftRadius: theme.radius.lg,
      borderTopRightRadius: theme.radius.lg,
      backgroundColor: theme.colors.surfaceMuted,
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    statusFill: {
      height: 6,
      borderTopLeftRadius: theme.radius.lg,
      borderTopRightRadius: theme.radius.lg,
    },
    statusThumb: {
      position: 'absolute',
      top: -11,
      marginLeft: -12,
      zIndex: 2,
    },
    statusThumbInner: {
      width: 32,
      height: 22,
      borderRadius: 9,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.colors.brand,
      shadowOpacity: 0.2,
      shadowRadius: 7,
      shadowOffset: { width: 0, height: 6 },
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    jobBody: {
      gap: 12,
    },
    jobRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 16,
    },
    jobInfo: {
      flex: 1,
      gap: 4,
    },
    jobTitle: {
      fontSize: 18,
      fontFamily: theme.font.familyDisplay,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    jobSub: {
      fontSize: 12,
      fontFamily: theme.font.familyBase,
      color: theme.colors.muted,
    },
    jobMeta: {
      alignItems: 'flex-end',
      gap: 4,
    },
    jobHectares: {
      fontSize: 14,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    jobDate: {
      fontSize: 12,
      fontFamily: theme.font.familyBase,
      color: theme.colors.muted,
    },
    jobFooter: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 16,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      paddingTop: 12,
    },
    jobBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    jobBadgeText: {
      fontSize: 10,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
      color: theme.colors.muted,
    },
    jobBadgeActive: {},
    jobBadgeTextActive: {
      color: theme.colors.brand,
    },
  })
