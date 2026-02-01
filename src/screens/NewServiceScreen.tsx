import { StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Card, FormFooter, PageHeader, PageLayout, Screen, SearchInput } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import { apiFetch } from '../services/apiClient'

export function NewServiceScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'NewService'>>()
  const { session } = useAuth()
  const { refresh } = useApiState()
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setError(null)
    if (!name.trim()) {
      setError('El nombre es obligatorio.')
      return
    }
    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }
    setSubmitting(true)
    try {
      const res = await apiFetch('/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
        token: session.access_token,
      })
      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'No se pudo crear el servicio')
      }
      const created = await res.json()
      await refresh()
      if (route.params?.returnTo) {
        navigation.navigate('NewJob', {
          selectServiceId: created.id,
          draftJobForm: route.params.draftJobForm,
        })
        return
      }
      navigation.navigate('Dashboard')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear el servicio'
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
              <Text style={styles.label}>Nuevo servicio</Text>
            </View>
            <SearchInput label="Nombre" value={name} onChange={setName} placeholder="Nombre" />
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
