import { StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Card, FormFooter, PageHeader, PageLayout, Screen, SearchInput, SelectField } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import { apiFetch } from '../services/apiClient'

export function NewProductScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'NewProduct'>>()
  const { session } = useAuth()
  const { refresh } = useApiState()
  const [form, setForm] = useState({
    name: '',
    type: '',
    unit: 'l',
    default_dose_per_ha: '',
    supplier: '',
    notes: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setError(null)
    if (!form.name.trim()) {
      setError('El nombre es obligatorio.')
      return
    }
    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }
    setSubmitting(true)
    try {
      const res = await apiFetch('/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          type: form.type.trim() || undefined,
          unit: form.unit,
          default_dose_per_ha: form.default_dose_per_ha ? Number(form.default_dose_per_ha) : undefined,
          supplier: form.supplier.trim() || undefined,
          notes: form.notes.trim() || undefined,
        }),
        token: session.access_token,
      })
      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'No se pudo crear el producto')
      }
      const created = await res.json()
      await refresh()
      if (route.params?.returnTo && route.params.jobId) {
        navigation.navigate('JobDetail', {
          jobId: route.params.jobId,
        })
        return
      }
      navigation.navigate('Dashboard')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear el producto'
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
              <Text style={styles.label}>Nuevo producto</Text>
            </View>
            <SearchInput
              label="Nombre"
              value={form.name}
              onChange={(value) => setForm((prev) => ({ ...prev, name: value }))}
              placeholder="Nombre"
            />
            <SelectField
              label="Unidad"
              value={form.unit}
              options={[
                { value: 'l', label: 'l' },
                { value: 'kg', label: 'kg' },
                { value: 'g', label: 'g' },
                { value: 'ml', label: 'ml' },
              ]}
              onSelect={(value) => setForm((prev) => ({ ...prev, unit: value }))}
            />
            <SearchInput
              label="Tipo"
              value={form.type}
              onChange={(value) => setForm((prev) => ({ ...prev, type: value }))}
            />
            <SearchInput
              label="Dosis por ha (default)"
              value={form.default_dose_per_ha}
              onChange={(value) => setForm((prev) => ({ ...prev, default_dose_per_ha: value }))}
            />
            <SearchInput
              label="Proveedor"
              value={form.supplier}
              onChange={(value) => setForm((prev) => ({ ...prev, supplier: value }))}
            />
            <SearchInput
              label="Notas"
              value={form.notes}
              onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))}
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
