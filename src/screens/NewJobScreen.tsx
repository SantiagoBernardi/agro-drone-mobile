import { StyleSheet, Text, View } from 'react-native'
import { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Card, FilterDropdown, FormFooter, FormList, PageHeader, PageLayout, Screen, SearchInput, Touchable } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import type { JobFormState } from '../types'
import { apiFetch } from '../services/apiClient'
import { clearCalendarCache } from '../services/calendarCache'
import { FileText, MapPinned, Tractor, User } from 'lucide-react-native'

export function NewJobScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const { session } = useAuth()
  const { apiState, refresh } = useApiState()
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'NewJob'>>()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clientOpen, setClientOpen] = useState(false)
  const [fieldOpen, setFieldOpen] = useState(false)
  const [serviceOpen, setServiceOpen] = useState(false)
  const [form, setForm] = useState<JobFormState>({
    client_id: '',
    field_id: '',
    service_id: '',
    title: '',
  })

  useEffect(() => {
    const params = route.params
    if (!params) return
    setForm((prev) => {
      const base = params.draftJobForm ?? prev
      const nextClientId = params.selectClientId ?? base.client_id
      const nextFieldId =
        params.selectFieldId ??
        (params.selectClientId && params.selectClientId !== base.client_id ? '' : base.field_id)
      return {
        ...base,
        client_id: nextClientId,
        field_id: nextFieldId,
        service_id: params.selectServiceId ?? base.service_id,
      }
    })
  }, [route.params, navigation])

  const filteredFields = form.client_id
    ? apiState.fields.filter((f) => f.client_id === form.client_id)
    : apiState.fields
  const clientLabel =
    apiState.clients.find((client) => client.id === form.client_id)?.name ?? 'Seleccionar'
  const fieldLabel =
    filteredFields.find((field) => field.id === form.field_id)?.name ?? 'Seleccionar'
  const serviceLabel =
    apiState.services.find((service) => service.id === form.service_id)?.name ?? 'Seleccionar'

  const handleSubmit = async () => {
    setError(null)

    if (!form.client_id || !form.field_id || !form.service_id) {
      setError('Selecciona cliente, campo y servicio')
      return
    }

    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }

    setSubmitting(true)
    try {
      const res = await apiFetch('/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: form.client_id,
          field_id: form.field_id,
          service_id: form.service_id,
          title: form.title.trim() || undefined,
          status: 'planned',
        }),
        token: session.access_token,
      })

      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'No se pudo crear el trabajo')
      }

      const newJob = await res.json()
      clearCalendarCache()
      await refresh()
      navigation.navigate('JobDetail', { jobId: newJob.id })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear el trabajo'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Screen
      footer={<BottomNav />}
      contentStyle={styles.screenContent}
      header={<PageHeader />}
    >
      <PageLayout>
        <Card style={styles.card}>
          <View style={styles.form}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>Nuevo trabajo</Text>
            </View>
            <FormList>
              <FilterDropdown
                label="Cliente"
                valueLabel={clientLabel}
                icon={<User size={16} color={theme.colors.muted} />}
                open={clientOpen}
                onToggle={() => setClientOpen((prev) => !prev)}
                options={apiState.clients.map((client) => ({ label: client.name, value: client.id }))}
                value={form.client_id}
                onSelect={(value) =>
                  setForm((prev) => ({ ...prev, client_id: value, field_id: '' }))
                }
                action={
                  <Touchable
                    style={styles.plusAction}
                    onPress={() =>
                      navigation.navigate('NewClient', {
                        returnTo: 'NewJob',
                        draftJobForm: form,
                      })
                    }
                  >
                    <Text style={styles.plusText}>+</Text>
                  </Touchable>
                }
              />
              <FilterDropdown
                label="Campo"
                valueLabel={fieldLabel}
                icon={<MapPinned size={16} color={theme.colors.muted} />}
                open={fieldOpen}
                onToggle={() => setFieldOpen((prev) => !prev)}
                options={filteredFields.map((field) => ({ label: field.name, value: field.id }))}
                value={form.field_id}
                onSelect={(value) => setForm((prev) => ({ ...prev, field_id: value }))}
                action={
                  <Touchable
                    style={styles.plusAction}
                    onPress={() =>
                      navigation.navigate('NewField', {
                        returnTo: 'NewJob',
                        draftJobForm: form,
                        selectClientId: form.client_id,
                      })
                    }
                  >
                    <Text style={styles.plusText}>+</Text>
                  </Touchable>
                }
              />
              <FilterDropdown
                label="Servicio"
                valueLabel={serviceLabel}
                icon={<Tractor size={16} color={theme.colors.muted} />}
                open={serviceOpen}
                onToggle={() => setServiceOpen((prev) => !prev)}
                options={apiState.services.map((service) => ({ label: service.name, value: service.id }))}
                value={form.service_id}
                onSelect={(value) => setForm((prev) => ({ ...prev, service_id: value }))}
                action={
                  <Touchable
                    style={styles.plusAction}
                    onPress={() =>
                      navigation.navigate('NewService', {
                        returnTo: 'NewJob',
                        draftJobForm: form,
                      })
                    }
                  >
                    <Text style={styles.plusText}>+</Text>
                  </Touchable>
                }
              />
            </FormList>
            <SearchInput
              value={form.title}
              onChange={(value) => setForm((prev) => ({ ...prev, title: value }))}
              placeholder="Ej: Lote norte - soja"
              icon={<FileText size={16} color={theme.colors.muted} />}
            />
            <FormFooter submitting={submitting} error={error} onSubmit={handleSubmit} />
            <Text style={styles.helper}>
              Despues de crear podes agregar ejecuciones, pilotos y productos.
            </Text>
          </View>
        </Card>
      </PageLayout>
    </Screen>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    screenContent: {
      paddingBottom: 140,
    },
    card: {
      padding: 20,
    },
    form: {
      gap: theme.spacing.sm,
    },
    label: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    sectionHeader: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      paddingBottom: 12,
      marginBottom: 8,
    },
    plusAction: {
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    plusText: {
      fontSize: 18,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.brand,
      lineHeight: 18,
    },
    helper: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
    },
  })
