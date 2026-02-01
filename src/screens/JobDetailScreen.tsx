import { StyleSheet, Text, View } from 'react-native'
import { useEffect, useState } from 'react'
import { useRoute, useNavigation } from '@react-navigation/native'
import type { RouteProp } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, HeaderBar, PageHeader, PageLayout, Screen, SectionTitle } from '../components/ui'
import { JobInfoCard, JobRunsList, JobPaymentCard } from '../components/job-detail'
import type { Job, JobRun, JobRunPilot, JobRunProduct, Payment } from '../types'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import { apiFetch } from '../services/apiClient'

export function JobDetailScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'JobDetail'>>()
  const { apiState } = useApiState()
  const { session } = useAuth()
  const [job, setJob] = useState<Job | null>(null)
  const [jobRuns, setJobRuns] = useState<JobRun[]>([])
  const [runPilots, setRunPilots] = useState<JobRunPilot[]>([])
  const [runProducts, setRunProducts] = useState<JobRunProduct[]>([])
  const [jobPayment, setJobPayment] = useState<Payment | null>(null)
  const [loading, setLoading] = useState(true)

  const id = route.params?.jobId

  const loadJob = async () => {
    if (!id || !session?.access_token) return
    setLoading(true)

    try {
      const [jobRes, runsRes, pilotsRes, productsRes, paymentsRes] = await Promise.all([
        apiFetch(`/jobs/${id}`, { token: session.access_token }),
        apiFetch(`/job-runs?job_id=${id}`, { token: session.access_token }),
        apiFetch(`/job-run-pilots?job_id=${id}`, { token: session.access_token }),
        apiFetch(`/job-run-products?job_id=${id}`, { token: session.access_token }),
        apiFetch(`/payments?job_id=${id}&page=1&limit=1`, { token: session.access_token }),
      ])

      if (jobRes.ok) {
        setJob(await jobRes.json())
      }
      if (runsRes.ok) {
        setJobRuns((await runsRes.json()) || [])
      }
      if (pilotsRes.ok) {
        setRunPilots((await pilotsRes.json()) || [])
      }
      if (productsRes.ok) {
        setRunProducts((await productsRes.json()) || [])
      }
      if (paymentsRes.ok) {
        const paymentsData = await paymentsRes.json()
        setJobPayment(paymentsData.data?.[0] || null)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadJob()
  }, [id, session?.access_token])

  if (!id) {
    return (
      <Screen
        footer={<BottomNav />}
        contentStyle={styles.screenContent}
        header={<PageHeader />}
      >
        <HeaderBar title="Detalle" />
        <PageLayout>
          <Text style={styles.muted}>Trabajo no encontrado</Text>
        </PageLayout>
      </Screen>
    )
  }

  return (
    <Screen
      footer={<BottomNav />}
      contentStyle={styles.screenContent}
      header={<PageHeader />}
    >
      <HeaderBar title="Detalle" />
      <PageLayout>
        <SectionTitle>Detalle de trabajo</SectionTitle>

        {loading ? <Text style={styles.muted}>Cargando...</Text> : null}
        {!loading && !job ? <Text style={styles.muted}>No se encontro el trabajo</Text> : null}

        {!loading && job && session?.access_token ? (
          <View style={styles.stack}>
            <JobInfoCard job={job} apiState={apiState} apiFetch={apiFetch} token={session.access_token} onUpdated={loadJob} />
            <JobRunsList
              job={job}
              runs={jobRuns}
              runPilots={runPilots}
              runProducts={runProducts}
              apiState={apiState}
              apiFetch={apiFetch}
              token={session.access_token}
              onUpdated={loadJob}
            />
            <JobPaymentCard
              job={job}
              payment={jobPayment}
              apiFetch={apiFetch}
              token={session.access_token}
              onUpdated={loadJob}
            />
          </View>
        ) : null}
      </PageLayout>
    </Screen>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    screenContent: {
      paddingBottom: 140,
    },
    muted: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
    },
    stack: {
      gap: theme.spacing.md,
    },
  })
