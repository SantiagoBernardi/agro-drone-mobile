import { StyleSheet, View } from 'react-native'
import { useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../navigation/types'
import { BottomNav, Button, Card, EmptyState, FormFooter, FormHeader, ListItem, PageHeader, PageLayout, Screen, SearchInput, SectionTitle, SelectField } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'
import { useApiState } from '../state/apiState'
import type { Product } from '../types'
import { apiFetch } from '../services/apiClient'

export function ProductsScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const { session } = useAuth()
  const { apiState, refresh } = useApiState()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    type: '',
    unit: 'l',
    default_dose_per_ha: '',
    supplier: '',
    notes: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const startEdit = (product: Product) => {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      type: product.type || '',
      unit: product.unit || 'l',
      default_dose_per_ha: product.default_dose_per_ha?.toString() || '',
      supplier: product.supplier || '',
      notes: product.notes || '',
    })
  }

  const resetEdit = () => {
    setEditingId(null)
    setForm({ name: '', type: '', unit: 'l', default_dose_per_ha: '', supplier: '', notes: '' })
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
    const res = await apiFetch(`/products/${editingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name.trim(),
        type: form.type.trim() || undefined,
        unit: form.unit,
        default_dose_per_ha: form.default_dose_per_ha
          ? Number(form.default_dose_per_ha)
          : undefined,
        supplier: form.supplier.trim() || undefined,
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
    const res = await apiFetch(`/products/${id}`, { method: 'DELETE', token: session.access_token })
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
          <SectionTitle>Productos</SectionTitle>
          <Button onPress={() => navigation.navigate('NewProduct')}>Nuevo producto</Button>
        </View>
        {editingId ? (
          <Card style={styles.card}>
            <View style={styles.form}>
              <FormHeader title="Editar producto" onCancel={resetEdit} />
              <SearchInput label="Nombre" value={form.name} onChange={(value) => setForm((prev) => ({ ...prev, name: value }))} />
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
              <SearchInput label="Tipo" value={form.type} onChange={(value) => setForm((prev) => ({ ...prev, type: value }))} />
              <SearchInput label="Dosis por ha (default)" value={form.default_dose_per_ha} onChange={(value) => setForm((prev) => ({ ...prev, default_dose_per_ha: value }))} />
              <SearchInput label="Proveedor" value={form.supplier} onChange={(value) => setForm((prev) => ({ ...prev, supplier: value }))} />
              <SearchInput label="Notas" value={form.notes} onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))} />
              <FormFooter submitting={saving} error={error} onSubmit={handleSave} submitLabel="Guardar" submittingLabel="Guardando..." />
            </View>
          </Card>
        ) : null}
        <View style={styles.list}>
          {apiState.products.length === 0 ? <EmptyState /> : null}
          {apiState.products.map((product) => (
            <ListItem
              key={product.id}
              title={product.name}
              subtitle={product.unit}
              onEdit={() => startEdit(product)}
              onDelete={() => handleDelete(product.id)}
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
