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
import type { Client } from '../types'
import { apiFetch } from '../services/apiClient'

export function ClientsScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const route = useRoute<RouteProp<AppStackParamList, 'Clients'>>()
  const { session } = useAuth()
  const { apiState, refresh } = useApiState()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    tax_id: '',
    address: '',
    notes: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const splitName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/)
    if (parts.length === 1) return { firstName: parts[0], lastName: '' }
    return { firstName: parts[0], lastName: parts.slice(1).join(' ') }
  }

  const startEdit = (client: Client) => {
    const { firstName, lastName } = splitName(client.name || '')
    setEditingId(client.id)
    setForm({
      firstName,
      lastName,
      phone: client.phone || '',
      email: client.email || '',
      tax_id: client.tax_id || '',
      address: client.address || '',
      notes: client.notes || '',
    })
  }

  useEffect(() => {
    const editId = route.params?.editClientId
    if (!editId) return
    const client = apiState.clients.find((item) => item.id === editId)
    if (client) {
      startEdit(client)
    }
  }, [route.params?.editClientId, apiState.clients])

  const resetEdit = () => {
    setEditingId(null)
    setForm({ firstName: '', lastName: '', phone: '', email: '', tax_id: '', address: '', notes: '' })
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
    const res = await apiFetch(`/clients/${editingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fullName,
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined,
        tax_id: form.tax_id.trim() || undefined,
        address: form.address.trim() || undefined,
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
    const res = await apiFetch(`/clients/${id}`, { method: 'DELETE', token: session.access_token })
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
          <SectionTitle>Clientes</SectionTitle>
          <Button onPress={() => navigation.navigate('NewClient')}>Nuevo cliente</Button>
        </View>
        {editingId ? (
          <Card style={styles.card}>
            <View style={styles.form}>
              <FormHeader title="Editar cliente" onCancel={resetEdit} />
              <SearchInput label="Nombre" value={form.firstName} onChange={(value) => setForm((prev) => ({ ...prev, firstName: value }))} />
              <SearchInput label="Apellido" value={form.lastName} onChange={(value) => setForm((prev) => ({ ...prev, lastName: value }))} />
              <SearchInput label="Telefono" value={form.phone} onChange={(value) => setForm((prev) => ({ ...prev, phone: value }))} />
              <SearchInput label="Email" value={form.email} onChange={(value) => setForm((prev) => ({ ...prev, email: value }))} />
              <SearchInput label="CUIT / Tax ID" value={form.tax_id} onChange={(value) => setForm((prev) => ({ ...prev, tax_id: value }))} />
              <SearchInput label="Direccion" value={form.address} onChange={(value) => setForm((prev) => ({ ...prev, address: value }))} />
              <SearchInput label="Notas" value={form.notes} onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))} />
              <FormFooter submitting={saving} error={error} onSubmit={handleSave} submitLabel="Guardar" submittingLabel="Guardando..." />
            </View>
          </Card>
        ) : null}
        <View style={styles.list}>
          {apiState.clients.length === 0 ? <EmptyState /> : null}
          {apiState.clients.map((client) => (
            <ListItem
              key={client.id}
              title={client.name}
              subtitle={client.phone || 'Sin telefono'}
              onEdit={() => startEdit(client)}
              onDelete={() => handleDelete(client.id)}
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
