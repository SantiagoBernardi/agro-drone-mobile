import { StyleSheet, View } from 'react-native'
import { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Button, Card, EmptyState, FormFooter, FormHeader, ListItem, PageHeader, PageLayout, Screen, SearchInput, SectionTitle } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import type { Service } from '../types'
import { apiFetch } from '../services/apiClient'

export function ServicesScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'Services'>>()
  const { session } = useAuth()
  const { apiState, refresh } = useApiState()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '' })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const startEdit = (service: Service) => {
    setEditingId(service.id)
    setForm({ name: service.name || '' })
  }

  useEffect(() => {
    const editId = route.params?.editServiceId
    if (!editId) return
    const service = apiState.services.find((item) => item.id === editId)
    if (service) {
      startEdit(service)
    }
  }, [route.params?.editServiceId, apiState.services])

  const resetEdit = () => {
    setEditingId(null)
    setForm({ name: '' })
    setError(null)
  }

  const handleSave = async () => {
    if (!editingId) return
    if (!form.name.trim()) {
      setError('El nombre es obligatorio.')
      return
    }
    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }
    setSaving(true)
    setError(null)
    const res = await apiFetch(`/services/${editingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name.trim() }),
      token: session.access_token,
    })
    if (!res.ok) {
      const message = await res.text()
      setError(message || 'No se pudo guardar')
      setSaving(false)
      return
    }
    await refresh()
    setSaving(false)
    resetEdit()
  }

  const handleDelete = async (id: string) => {
    if (!session?.access_token) return
    const res = await apiFetch(`/services/${id}`, { method: 'DELETE', token: session.access_token })
    if (res.ok) {
      refresh()
    }
  }

  return (
    <Screen
      footer={<BottomNav />}
      contentStyle={styles.screenContent}
      header={<PageHeader />}
    >
      <PageLayout>
        <View style={styles.headerRow}>
          <SectionTitle>Servicios</SectionTitle>
          <Button onPress={() => navigation.navigate('NewService')}>Nuevo servicio</Button>
        </View>
        {editingId ? (
          <Card style={styles.card}>
            <View style={styles.form}>
              <FormHeader title="Editar servicio" onCancel={resetEdit} />
              <SearchInput label="Nombre" value={form.name} onChange={(value) => setForm({ name: value })} />
              <FormFooter submitting={saving} error={error} onSubmit={handleSave} submitLabel="Guardar" submittingLabel="Guardando..." />
            </View>
          </Card>
        ) : null}
        <View style={styles.list}>
          {apiState.services.length === 0 ? <EmptyState /> : null}
          {apiState.services.map((service) => (
            <ListItem
              key={service.id}
              title={service.name}
              onEdit={() => startEdit(service)}
              onDelete={() => handleDelete(service.id)}
            />
          ))}
        </View>
      </PageLayout>
    </Screen>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    screenContent: {
      paddingBottom: 140,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    card: {
      padding: 20,
    },
    form: {
      gap: theme.spacing.sm,
    },
    list: {
      gap: theme.spacing.sm,
    },
  })
