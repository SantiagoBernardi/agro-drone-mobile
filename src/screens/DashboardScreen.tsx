import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useEffect, useMemo, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Card, EmptyState, PageHeader, PageLayout, Screen, SectionTitle, Touchable } from '../components/ui'
import { useApiState } from '../state/apiState'
import { useAuth } from '../state/auth'
import { useTheme } from '../state/theme'
import { apiFetch } from '../services/apiClient'
import { getCalendarCache, setCalendarCache } from '../services/calendarCache'
import { CreditCard, FileCheck, Plane, Sun } from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'

export function DashboardScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const { apiState, loading } = useApiState()
  const { session } = useAuth()
  const [trackWidthByJobId, setTrackWidthByJobId] = useState<Record<string, number>>({})
  const [calendarJobs, setCalendarJobs] = useState<Job[]>([])

  useEffect(() => {
    let active = true
    if (!session?.access_token) {
      setCalendarJobs([])
      return undefined
    }

    const fromDate = new Date(currentYear, currentMonth, 1).toISOString().slice(0, 10)
    const toDate = new Date(currentYear, currentMonth + 1, 0).toISOString().slice(0, 10)
    const monthKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`
    const cachedJobs = getCalendarCache(monthKey)
    if (cachedJobs) {
      setCalendarJobs(cachedJobs as Job[])
      return undefined
    }

    const loadCalendarJobs = async () => {
      const res = await apiFetch(`/reports/dashboard?from=${fromDate}&to=${toDate}`, {
        token: session.access_token,
      })
      if (!res.ok) {
        if (active) setCalendarJobs([])
        return
      }
      const data = await res.json()
      if (!active) return
      const nextJobs = data.jobs || []
      setCalendarJobs(nextJobs)
      setCalendarCache(monthKey, nextJobs)
    }

    loadCalendarJobs()
    return () => {
      active = false
    }
  }, [currentMonth, currentYear, session?.access_token])

  const paidDateByJobId = useMemo(() => {
    const map: Record<string, string | null> = {}
    calendarJobs.forEach((job) => {
      if (job.paid_date) map[job.id] = job.paid_date
    })
    apiState.jobs.forEach((job) => {
      if (job.paid_date) map[job.id] = job.paid_date
    })
    return map
  }, [calendarJobs, apiState.jobs])

  const today = new Date()
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const monthLabels = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ]
  const weekdayLabels = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do']
  const firstDay = new Date(currentYear, currentMonth, 1)
  const firstDayOffset = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const totalCells = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7

  const doneDays = useMemo(() => {
    const set = new Set<number>()
    calendarJobs.forEach((job) => {
      if (job.status === 'done' && job.done_date) {
        const date = new Date(job.done_date)
        if (date.getFullYear() === currentYear && date.getMonth() === currentMonth) {
          set.add(date.getDate())
        }
      }
    })
    return set
  }, [calendarJobs, currentYear, currentMonth])

  const invoiceDays = useMemo(() => {
    const set = new Set<number>()
    calendarJobs.forEach((job) => {
      if (job.invoiced) {
        const invoiceDateValue = job.invoiced_date ?? job.created_at
        if (invoiceDateValue) {
          const date = new Date(invoiceDateValue)
          if (date.getFullYear() === currentYear && date.getMonth() === currentMonth) {
            set.add(date.getDate())
          }
        }
      }
    })
    return set
  }, [calendarJobs, currentYear, currentMonth])

  const paidDays = useMemo(() => {
    const set = new Set<number>()
    Object.values(paidDateByJobId).forEach((paidDateValue) => {
      if (!paidDateValue) return
      const date = new Date(paidDateValue)
      if (date.getFullYear() === currentYear && date.getMonth() === currentMonth) {
        set.add(date.getDate())
      }
    })
    return set
  }, [paidDateByJobId, currentYear, currentMonth])

  const isToday = (date: Date) =>
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()

  const isFuture = (date: Date) => date > today

  return (
    <Screen
      scroll={false}
      footer={<BottomNav active="dashboard" />}
      header={<PageHeader />}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <PageLayout size="lg" style={styles.pageLayout}>
        <View style={styles.section}>
          <Card style={styles.calendarCard}>
            <View style={styles.calendarHeader}>
              <Text style={styles.calendarTitle}>
                {monthLabels[currentMonth]} {currentYear}
              </Text>
              <View style={styles.calendarArrows}>
                <Touchable
                  style={styles.calendarArrowButton}
                  onPress={() => {
                    if (currentMonth === 0) {
                      setCurrentMonth(11)
                      setCurrentYear((prev) => prev - 1)
                    } else {
                      setCurrentMonth((prev) => prev - 1)
                    }
                  }}
                >
                  <Text style={styles.calendarArrow}>‹</Text>
                </Touchable>
                <Touchable
                  style={styles.calendarArrowButton}
                  onPress={() => {
                    if (currentMonth === 11) {
                      setCurrentMonth(0)
                      setCurrentYear((prev) => prev + 1)
                    } else {
                      setCurrentMonth((prev) => prev + 1)
                    }
                  }}
                >
                  <Text style={styles.calendarArrow}>›</Text>
                </Touchable>
              </View>
            </View>
            <View style={styles.weekdays}>
              {weekdayLabels.map((label) => (
                <Text key={label} style={styles.weekdayText}>
                  {label}
                </Text>
              ))}
            </View>
            <View style={styles.calendarGrid}>
              {Array.from({ length: totalCells }).map((_, index) => {
                const dayNumber = index - firstDayOffset + 1
                if (dayNumber < 1 || dayNumber > daysInMonth) {
                  return <View key={`empty-${index}`} style={styles.emptyCell} />
                }
                const date = new Date(currentYear, currentMonth, dayNumber)
                const showDone = doneDays.has(dayNumber)
                const showInvoice = invoiceDays.has(dayNumber)
                const showPaid = paidDays.has(dayNumber)
                const showToday = isToday(date)
                const showWeather = isFuture(date)
                return (
                  <View key={`day-${dayNumber}`} style={styles.dayCell}>
                    <View
                      style={[
                        styles.dayNumber,
                        showDone ? styles.dayDone : null,
                        showToday && !showDone ? styles.dayToday : null,
                      ]}
                    >
                      {showDone && showToday ? <View style={styles.dayTodayOutline} /> : null}
                      <Text style={[styles.dayText, showDone ? styles.dayTextDone : null]}>
                        {dayNumber}
                      </Text>
                    </View>
                    <View style={styles.dayIcons}>
                      {showInvoice ? <FileCheck size={14} color={theme.colors.brand} /> : null}
                      {showPaid ? <CreditCard size={14} color={theme.colors.brand} /> : null}
                      {!showInvoice && !showPaid && showWeather ? (
                        <Sun size={14} color="#F59E0B" />
                      ) : null}
                    </View>
                  </View>
                )
              })}
            </View>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={styles.legendDot} />
                <Text style={styles.legendText}>Trabajo realizado</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={styles.legendIcons}>
                  <FileCheck size={12} color={theme.colors.brand} />
                  <CreditCard size={12} color={theme.colors.brand} />
                </View>
                <Text style={styles.legendText}>Facturado/pagado</Text>
              </View>
              <View style={styles.legendItem}>
                <Sun size={12} color="#F59E0B" />
                <Text style={styles.legendText}>Ventana OK</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={styles.legendToday} />
                <Text style={styles.legendText}>Hoy</Text>
              </View>
            </View>
          </Card>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <SectionTitle>Trabajos</SectionTitle>
          </View>
          {loading ? <Text style={styles.muted}>Cargando...</Text> : null}
          {!loading && apiState.jobs.length === 0 ? <EmptyState /> : null}
          {!loading &&
            apiState.jobs.slice(0, 5).map((job) => {
              const field = apiState.fields.find((item) => item.id === job.field_id)
              const client = apiState.clients.find((item) => item.id === job.client_id)
              const service = apiState.services.find((item) => item.id === job.service_id)
              const statusIndex =
                job.status === 'done' ? 2 : job.status === 'in_progress' ? 1 : 0
              const statusLeft = statusIndex === 0 ? 0 : statusIndex === 1 ? 0.5 : 1
              const trackWidth = trackWidthByJobId[job.id] ?? 0
              const thumbOffset = trackWidth ? trackWidth * statusLeft - 16 : 0
              const jobDateValue =
                job.status === 'done'
                  ? job.done_date
                  : job.status === 'in_progress'
                    ? job.last_run_date
                    : null
              const isPaid = Boolean(paidDateByJobId[job.id])
              const invoiceLabel = job.invoiced ? 'Facturado' : 'Factura'
              const paymentLabel = isPaid ? 'Pagado' : 'Pago'
              return (
                <Touchable
                  key={job.id}
                  onPress={() => navigation.navigate('JobDetail', { jobId: job.id })}
                >
                  <View style={styles.jobCard}>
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
                        style={[styles.statusFill, { width: `${statusLeft * 100}%` }]}
                      />
                    </View>
                    <View style={[styles.statusThumb, { left: thumbOffset }]}>
                      <View style={styles.statusThumbInner}>
                        <Plane size={14} color={theme.colors.brand} />
                      </View>
                    </View>
                    <View style={styles.jobRow}>
                      <View style={styles.jobInfo}>
                        <Text style={styles.jobTitle}>
                          {client?.name || 'Cliente sin nombre'}
                        </Text>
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
                </Touchable>
              )
            })}
        </View>
          <View style={styles.bottomSpacer} />
        </PageLayout>
      </ScrollView>

    </Screen>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    scrollContent: {
      gap: 8,
      paddingBottom: 140,
    },
    pageLayout: {
      paddingTop: 4,
    },
    section: {
      gap: 12,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    calendarCard: {
      borderRadius: 20,
      paddingVertical: 16,
      paddingHorizontal: 20,
    },
    calendarHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    calendarTitle: {
      fontSize: theme.font.sizeLg,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    calendarArrows: {
      flexDirection: 'row',
      gap: 8,
    },
    calendarArrowButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    calendarArrow: {
      fontSize: 22,
      color: theme.colors.muted,
    },
    weekdays: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 20,
    },
    weekdayText: {
      flex: 1,
      textAlign: 'center',
      fontSize: 10,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 2,
      color: theme.colors.muted,
    },
    calendarGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 12,
    },
    emptyCell: {
      width: '14.28%',
      height: 40,
    },
    dayCell: {
      width: '14.28%',
      height: 44,
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 2,
    },
    dayNumber: {
      position: 'relative',
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayDone: {
      backgroundColor: theme.colors.brand,
      borderRadius: 12,
    },
    dayToday: {
      width: 28,
      height: 28,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.colors.muted,
      backgroundColor: 'rgba(255,255,255,0.6)',
    },
    dayTodayOutline: {
      position: 'absolute',
      width: 28,
      height: 28,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.colors.muted,
    },
    dayText: {
      fontSize: 11,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    dayTextDone: {
      color: '#FFFFFF',
    },
    dayIcons: {
      flexDirection: 'row',
      gap: 4,
    },
    legend: {
      marginTop: 16,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      paddingTop: 16,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      width: '45%',
    },
    legendIcons: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    legendDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.brand,
    },
    legendToday: {
      width: 8,
      height: 8,
      borderRadius: 2,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    legendText: {
      fontSize: 9,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.4,
      color: theme.colors.muted,
    },
    muted: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      color: theme.colors.muted,
    },
    jobCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderTopLeftRadius: theme.radius.lg - 4,
      borderTopRightRadius: theme.radius.lg - 4,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 20,
      paddingTop: 24,
      gap: 12,
      shadowColor: theme.shadow.color,
      shadowOpacity: theme.shadow.opacity,
      shadowRadius: theme.shadow.radius,
      shadowOffset: { width: 0, height: theme.shadow.offsetY },
      elevation: 2,
    },
    statusTrack: {
      height: 6,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
      backgroundColor: theme.colors.surfaceMuted,
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    statusFill: {
      height: 6,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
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
    bottomSpacer: {
      height: 96,
    },
  })
