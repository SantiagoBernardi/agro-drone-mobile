import { Alert, StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import type { ApiState, JobRun, JobRunPilot, JobRunProduct } from '../../types'
import { Button, DateField, SearchInput, SelectField, Touchable } from '../ui'
import { useTheme } from '../../state/theme'
import type { ApiFetchOptions } from '../../services/apiClient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../../navigation/types'

type JobRunCardProps = {
  run: JobRun
  jobId: string
  pilots: JobRunPilot[]
  products: JobRunProduct[]
  apiState: ApiState
  apiFetch: (path: string, options?: ApiFetchOptions) => Promise<Response>
  token: string
  onUpdated: () => void
}

export function JobRunCard({
  run,
  jobId,
  pilots,
  products,
  apiState,
  apiFetch,
  token,
  onUpdated,
}: JobRunCardProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const [expanded, setExpanded] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    date: run.date,
    hectares_done: String(run.hectares_done || ''),
    weather_summary: run.weather_summary || '',
    notes: run.notes || '',
  })
  const [editError, setEditError] = useState<string | null>(null)
  const [showPilotForm, setShowPilotForm] = useState(false)
  const [showProductForm, setShowProductForm] = useState(false)
  const [pilotForm, setPilotForm] = useState({ pilot_id: '', role: '' })
  const [productForm, setProductForm] = useState({
    product_id: '',
    dose_per_ha: '',
    quantity_total: '',
    unit: 'l',
  })
  const [pilotError, setPilotError] = useState<string | null>(null)
  const [productError, setProductError] = useState<string | null>(null)

  const pilotNames = pilots
    .map((p) => apiState.pilots.find((pilot) => pilot.id === p.pilot_id)?.name)
    .filter(Boolean)

  const handleEditRun = async () => {
    setEditError(null)

    if (!editForm.date || !editForm.hectares_done) {
      setEditError('Completa fecha y hectareas')
      return
    }

    const res = await apiFetch(`/job-runs/${run.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: editForm.date,
        hectares_done: Number(editForm.hectares_done),
        weather_summary: editForm.weather_summary || null,
        notes: editForm.notes || null,
      }),
      token,
    })

    if (!res.ok) {
      setEditError('No se pudo actualizar la ejecucion')
      return
    }

    setIsEditing(false)
    onUpdated()
  }

  const handleDeleteRun = () => {
    Alert.alert('Eliminar ejecucion', '?Eliminar esta ejecucion?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await apiFetch(`/job-runs/${run.id}`, { method: 'DELETE', token })
          onUpdated()
        },
      },
    ])
  }

  const handleAddPilot = async () => {
    setPilotError(null)
    if (!pilotForm.pilot_id) {
      setPilotError('Selecciona un piloto')
      return
    }
    const res = await apiFetch('/job-run-pilots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        run_id: run.id,
        pilot_id: pilotForm.pilot_id,
        role: pilotForm.role || undefined,
      }),
      token,
    })
    if (!res.ok) {
      setPilotError('No se pudo agregar el piloto')
      return
    }
    setPilotForm({ pilot_id: '', role: '' })
    setShowPilotForm(false)
    onUpdated()
  }

  const handleRemovePilot = async (pilotId: string) => {
    await apiFetch(`/job-run-pilots?run_id=${run.id}&pilot_id=${pilotId}`, {
      method: 'DELETE',
      token,
    })
    onUpdated()
  }

  const handleAddProduct = async () => {
    setProductError(null)
    if (!productForm.product_id || !productForm.dose_per_ha || !productForm.quantity_total) {
      setProductError('Completa todos los campos')
      return
    }
    const res = await apiFetch('/job-run-products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        run_id: run.id,
        product_id: productForm.product_id,
        dose_per_ha: Number(productForm.dose_per_ha),
        quantity_total: Number(productForm.quantity_total),
        unit: productForm.unit,
      }),
      token,
    })
    if (!res.ok) {
      setProductError('No se pudo agregar el producto')
      return
    }
    setProductForm({ product_id: '', dose_per_ha: '', quantity_total: '', unit: 'l' })
    setShowProductForm(false)
    onUpdated()
  }

  const handleRemoveProduct = async (productId: string) => {
    await apiFetch(`/job-run-products?run_id=${run.id}&product_id=${productId}`, {
      method: 'DELETE',
      token,
    })
    onUpdated()
  }

  return (
    <View style={styles.container}>
      <Touchable style={styles.header} onPress={() => setExpanded((prev) => !prev)}>
        <View>
          <Text style={styles.title}>{run.hectares_done} ha</Text>
          <Text style={styles.subtitle}>
            {run.date}
            {run.weather_summary ? ` ? ${run.weather_summary}` : ''}
          </Text>
          {pilotNames.length > 0 ? (
            <Text style={styles.subtitle}>{pilotNames.join(', ')}</Text>
          ) : null}
        </View>
        <Text style={styles.chevron}>{expanded ? '?' : '?'}</Text>
      </Touchable>

      {expanded ? (
        <View style={styles.body}>
          {isEditing ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Editar ejecucion</Text>
              <DateField
                label="Fecha"
                value={editForm.date}
                onChange={(value) => setEditForm((prev) => ({ ...prev, date: value }))}
              />
              <SearchInput
                label="Hectareas"
                value={editForm.hectares_done}
                onChange={(value) =>
                  setEditForm((prev) => ({ ...prev, hectares_done: value }))
                }
                placeholder="50"
              />
              <SearchInput
                label="Clima"
                value={editForm.weather_summary}
                onChange={(value) =>
                  setEditForm((prev) => ({ ...prev, weather_summary: value }))
                }
              />
              <SearchInput
                label="Notas"
                value={editForm.notes}
                onChange={(value) => setEditForm((prev) => ({ ...prev, notes: value }))}
                multiline
              />
              <View style={styles.actionRow}>
                <Button onPress={handleEditRun}>Guardar</Button>
                <Button
                  variant="ghost"
                  onPress={() => {
                    setIsEditing(false)
                    setEditForm({
                      date: run.date,
                      hectares_done: String(run.hectares_done || ''),
                      weather_summary: run.weather_summary || '',
                      notes: run.notes || '',
                    })
                    setEditError(null)
                  }}
                >
                  Cancelar
                </Button>
              </View>
              {editError ? <Text style={styles.error}>{editError}</Text> : null}
            </View>
          ) : run.notes ? (
            <Text style={styles.notes}>{run.notes}</Text>
          ) : null}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pilotos</Text>
              <Button
                variant="ghost"
                onPress={() => {
                  setShowPilotForm((prev) => !prev)
                  setShowProductForm(false)
                }}
              >
                {showPilotForm ? 'Cerrar' : '+ Agregar'}
              </Button>
            </View>
            {pilots.length === 0 && !showPilotForm ? (
              <Text style={styles.muted}>Sin pilotos asignados</Text>
            ) : null}
            {pilots.map((p) => {
              const pilot = apiState.pilots.find((item) => item.id === p.pilot_id)
              return (
                <View key={p.pilot_id} style={styles.inlineRow}>
                  <Text style={styles.inlineText}>
                    {pilot?.name || p.pilot_id}
                    {p.role ? ` ? ${p.role}` : ''}
                  </Text>
                  <Button variant="ghost" onPress={() => handleRemovePilot(p.pilot_id)}>
                    Quitar
                  </Button>
                </View>
              )
            })}
            {showPilotForm ? (
              <View style={styles.formBlock}>
                <SelectField
                  label="Piloto"
                  value={pilotForm.pilot_id}
                  options={apiState.pilots.map((pilot) => ({
                    label: pilot.name,
                    value: pilot.id,
                  }))}
                  onSelect={(value) => setPilotForm((prev) => ({ ...prev, pilot_id: value }))}
                  actionLabel="Crear"
                  onAction={() =>
                    navigation.navigate('NewPilot', {
                      returnTo: 'JobDetail',
                      selectRunId: run.id,
                      jobId,
                    })
                  }
                />
                <SearchInput
                  label="Rol (opcional)"
                  value={pilotForm.role}
                  onChange={(value) => setPilotForm((prev) => ({ ...prev, role: value }))}
                />
                <View style={styles.actionRow}>
                  <Button onPress={handleAddPilot}>Agregar</Button>
                  {pilotError ? <Text style={styles.error}>{pilotError}</Text> : null}
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Productos</Text>
              <Button
                variant="ghost"
                onPress={() => {
                  setShowProductForm((prev) => !prev)
                  setShowPilotForm(false)
                }}
              >
                {showProductForm ? 'Cerrar' : '+ Agregar'}
              </Button>
            </View>
            {products.length === 0 && !showProductForm ? (
              <Text style={styles.muted}>Sin productos asignados</Text>
            ) : null}
            {products.map((p) => {
              const product = apiState.products.find((item) => item.id === p.product_id)
              return (
                <View key={p.product_id} style={styles.inlineRow}>
                  <Text style={styles.inlineText}>
                    {product?.name || p.product_id} ? {p.dose_per_ha} {p.unit}/ha ? {p.quantity_total}{' '}
                    {p.unit}
                  </Text>
                  <Button variant="ghost" onPress={() => handleRemoveProduct(p.product_id)}>
                    Quitar
                  </Button>
                </View>
              )
            })}
            {showProductForm ? (
              <View style={styles.formBlock}>
                <SelectField
                  label="Producto"
                  value={productForm.product_id}
                  options={apiState.products.map((product) => ({
                    label: product.name,
                    value: product.id,
                  }))}
                  onSelect={(value) => {
                    const product = apiState.products.find((item) => item.id === value)
                    setProductForm((prev) => ({
                      ...prev,
                      product_id: value,
                      unit: product?.unit || 'l',
                    }))
                  }}
                  actionLabel="Crear"
                  onAction={() =>
                    navigation.navigate('NewProduct', {
                      returnTo: 'JobDetail',
                      selectRunId: run.id,
                      jobId,
                    })
                  }
                />
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <SearchInput
                      label="Dosis/ha"
                      value={productForm.dose_per_ha}
                      onChange={(value) =>
                        setProductForm((prev) => ({ ...prev, dose_per_ha: value }))
                      }
                      placeholder="0"
                    />
                  </View>
                  <View style={styles.flex}>
                    <SearchInput
                      label="Cantidad total"
                      value={productForm.quantity_total}
                      onChange={(value) =>
                        setProductForm((prev) => ({ ...prev, quantity_total: value }))
                      }
                      placeholder="0"
                    />
                  </View>
                </View>
                <View style={styles.actionRow}>
                  <Button onPress={handleAddProduct}>Agregar</Button>
                  {productError ? <Text style={styles.error}>{productError}</Text> : null}
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.actionRow}>
            <Button
              variant="ghost"
              onPress={() => {
                setIsEditing(true)
                setShowPilotForm(false)
                setShowProductForm(false)
              }}
            >
              Editar
            </Button>
            <Button variant="ghost" onPress={handleDeleteRun}>
              Eliminar
            </Button>
          </View>
        </View>
      ) : null}
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    header: {
      padding: theme.spacing.md,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    title: {
      fontSize: theme.font.sizeMd,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
      marginTop: 2,
    },
    chevron: {
      color: theme.colors.muted,
    },
    body: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      padding: theme.spacing.md,
      gap: theme.spacing.md,
    },
    section: {
      gap: theme.spacing.sm,
    },
    sectionTitle: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    notes: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
    },
    muted: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
    },
    inlineRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    inlineText: {
      flex: 1,
      fontSize: theme.font.sizeSm,
      color: theme.colors.text,
    },
    formBlock: {
      gap: theme.spacing.sm,
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      flexWrap: 'wrap',
    },
    error: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.danger,
    },
    row: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    flex: {
      flex: 1,
    },
  })
