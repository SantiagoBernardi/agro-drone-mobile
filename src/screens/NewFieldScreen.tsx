import { StyleSheet, Text, View } from 'react-native'
import { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Card, FormFooter, PageHeader, PageLayout, Screen, SearchInput, SelectField } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import { apiFetch } from '../services/apiClient'

export function NewFieldScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'NewField'>>()
  const { session } = useAuth()
  const { apiState, refresh } = useApiState()
  const [form, setForm] = useState({
    client_id: '',
    name: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const clientId = route.params?.selectClientId || route.params?.draftJobForm?.client_id || ''
    if (clientId) {
      setForm((prev) => ({ ...prev, client_id: clientId }))
    }
  }, [route.params])

  const handleSubmit = async () => {
    setError(null)
    if (!form.client_id || !form.name.trim()) {
      setError('Selecciona un cliente y un nombre de campo.')
      return
    }
    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }
    setSubmitting(true)
    try {
      const res = await apiFetch('/fields', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: form.client_id,
          name: form.name.trim(),
        }),
        token: session.access_token,
      })
      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'No se pudo crear el campo')
      }
      const created = await res.json()
      await refresh()
      if (route.params?.returnTo) {
        navigation.navigate('NewJob', {
          selectFieldId: created.id,
          selectClientId: created.client_id,
          draftJobForm: route.params.draftJobForm,
        })
        return
      }
      navigation.navigate('Dashboard')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear el campo'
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
              <Text style={styles.label}>Nuevo campo</Text>
            </View>
            <SelectField
              label="Cliente"
              value={form.client_id}
              placeholder="Seleccionar"
              options={apiState.clients.map((client) => ({ label: client.name, value: client.id }))}
              onSelect={(value) => setForm((prev) => ({ ...prev, client_id: value }))}
            />
            <SearchInput
              label="Nombre del campo"
              value={form.name}
              onChange={(value) => setForm((prev) => ({ ...prev, name: value }))}
              placeholder="Nombre del campo"
            />
            <FormFooter submitting={submitting} error={error} onSubmit={handleSubmit} />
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
  })
