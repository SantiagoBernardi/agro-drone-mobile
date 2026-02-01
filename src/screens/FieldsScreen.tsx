import { StyleSheet, View } from 'react-native'
import { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Button, Card, EmptyState, FormFooter, FormHeader, ListItem, PageHeader, PageLayout, Screen, SearchInput, SectionTitle, SelectField } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import type { Field } from '../types'
import { apiFetch } from '../services/apiClient'

export function FieldsScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'Fields'>>()
  const { session } = useAuth()
  const { apiState, refresh } = useApiState()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    client_id: '',
    name: '',
    location: '',
    area_ha: '',
    gps_lat: '',
    gps_lng: '',
    notes: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const startEdit = (field: Field) => {
    setEditingId(field.id)
    setForm({
      client_id: field.client_id,
      name: field.name || '',
      location: field.location || '',
      area_ha: field.area_ha?.toString() || '',
      gps_lat: field.gps_lat?.toString() || '',
      gps_lng: field.gps_lng?.toString() || '',
      notes: field.notes || '',
    })
  }

  useEffect(() => {
    const editId = route.params?.editFieldId
    if (!editId) return
    const field = apiState.fields.find((item) => item.id === editId)
    if (field) {
      startEdit(field)
    }
  }, [route.params?.editFieldId, apiState.fields])

  const resetEdit = () => {
    setEditingId(null)
    setForm({
      client_id: '',
      name: '',
      location: '',
      area_ha: '',
      gps_lat: '',
      gps_lng: '',
      notes: '',
    })
    setError(null)
  }

  const handleSave = async () => {
    if (!editingId) return
    if (!form.client_id || !form.name.trim()) {
      setError('Cliente y nombre son obligatorios.')
      return
    }
    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }
    setSaving(true)
    setError(null)
    const res = await apiFetch(`/fields/${editingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: form.client_id,
        name: form.name.trim(),
        location: form.location.trim() || undefined,
        area_ha: form.area_ha ? Number(form.area_ha) : undefined,
        gps_lat: form.gps_lat ? Number(form.gps_lat) : undefined,
        gps_lng: form.gps_lng ? Number(form.gps_lng) : undefined,
        notes: form.notes.trim() || undefined,
      }),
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
    const res = await apiFetch(`/fields/${id}`, { method: 'DELETE', token: session.access_token })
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
          <SectionTitle>Campos</SectionTitle>
          <Button onPress={() => navigation.navigate('NewField')}>Nuevo campo</Button>
        </View>
        {editingId ? (
          <Card style={styles.card}>
            <View style={styles.form}>
              <FormHeader title="Editar campo" onCancel={resetEdit} />
              <SelectField
                label="Cliente"
                value={form.client_id}
                placeholder="Seleccionar"
                options={apiState.clients.map((client) => ({ label: client.name, value: client.id }))}
                onSelect={(value) => setForm((prev) => ({ ...prev, client_id: value }))}
              />
              <SearchInput label="Nombre del campo" value={form.name} onChange={(value) => setForm((prev) => ({ ...prev, name: value }))} />
              <SearchInput label="Ubicacion" value={form.location} onChange={(value) => setForm((prev) => ({ ...prev, location: value }))} />
              <SearchInput label="Area (ha)" value={form.area_ha} onChange={(value) => setForm((prev) => ({ ...prev, area_ha: value }))} />
              <SearchInput label="GPS lat" value={form.gps_lat} onChange={(value) => setForm((prev) => ({ ...prev, gps_lat: value }))} />
              <SearchInput label="GPS lng" value={form.gps_lng} onChange={(value) => setForm((prev) => ({ ...prev, gps_lng: value }))} />
              <SearchInput label="Notas" value={form.notes} onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))} />
              <FormFooter submitting={saving} error={error} onSubmit={handleSave} submitLabel="Guardar" submittingLabel="Guardando..." />
            </View>
          </Card>
        ) : null}
        <View style={styles.list}>
          {apiState.fields.length === 0 ? <EmptyState /> : null}
          {apiState.fields.map((field) => (
            <ListItem
              key={field.id}
              title={field.name}
              subtitle={apiState.clients.find((client) => client.id === field.client_id)?.name || 'Cliente'}
              onEdit={() => startEdit(field)}
              onDelete={() => handleDelete(field.id)}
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
