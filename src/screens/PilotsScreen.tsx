import { StyleSheet, View } from 'react-native'
import { useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Button, Card, EmptyState, FormFooter, FormHeader, ListItem, PageHeader, PageLayout, Screen, SearchInput, SectionTitle } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import type { Pilot } from '../types'
import { apiFetch } from '../services/apiClient'

export function PilotsScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const { session } = useAuth()
  const { apiState, refresh } = useApiState()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    license: '',
    notes: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const splitName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/)
    if (parts.length === 1) return { firstName: parts[0], lastName: '' }
    return { firstName: parts[0], lastName: parts.slice(1).join(' ') }
  }

  const startEdit = (pilot: Pilot) => {
    const { firstName, lastName } = splitName(pilot.name || '')
    setEditingId(pilot.id)
    setForm({
      firstName,
      lastName,
      phone: pilot.phone || '',
      license: pilot.license || '',
      notes: pilot.notes || '',
    })
  }

  const resetEdit = () => {
    setEditingId(null)
    setForm({ firstName: '', lastName: '', phone: '', license: '', notes: '' })
    setError(null)
  }

  const handleSave = async () => {
    if (!editingId) return
    if (!form.firstName.trim()) {
      setError('El nombre es obligatorio.')
      return
    }
    if (!form.lastName.trim()) {
      setError('El apellido es obligatorio.')
      return
    }
    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }
    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`
    setSaving(true)
    setError(null)
    const res = await apiFetch(`/pilots/${editingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fullName,
        phone: form.phone.trim() || undefined,
        license: form.license.trim() || undefined,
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
    const res = await apiFetch(`/pilots/${id}`, { method: 'DELETE', token: session.access_token })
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
          <SectionTitle>Pilotos</SectionTitle>
          <Button onPress={() => navigation.navigate('NewPilot')}>Nuevo piloto</Button>
        </View>
        {editingId ? (
          <Card style={styles.card}>
            <View style={styles.form}>
              <FormHeader title="Editar piloto" onCancel={resetEdit} />
              <SearchInput label="Nombre" value={form.firstName} onChange={(value) => setForm((prev) => ({ ...prev, firstName: value }))} />
              <SearchInput label="Apellido" value={form.lastName} onChange={(value) => setForm((prev) => ({ ...prev, lastName: value }))} />
              <SearchInput label="Telefono" value={form.phone} onChange={(value) => setForm((prev) => ({ ...prev, phone: value }))} />
              <SearchInput label="Licencia" value={form.license} onChange={(value) => setForm((prev) => ({ ...prev, license: value }))} />
              <SearchInput label="Notas" value={form.notes} onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))} />
              <FormFooter submitting={saving} error={error} onSubmit={handleSave} submitLabel="Guardar" submittingLabel="Guardando..." />
            </View>
          </Card>
        ) : null}
        <View style={styles.list}>
          {apiState.pilots.length === 0 ? <EmptyState /> : null}
          {apiState.pilots.map((pilot) => (
            <ListItem
              key={pilot.id}
              title={pilot.name}
              subtitle={pilot.phone || 'Sin telefono'}
              onEdit={() => startEdit(pilot)}
              onDelete={() => handleDelete(pilot.id)}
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
