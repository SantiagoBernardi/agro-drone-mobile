import { StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import type { ApiState, Job } from '../../types'
import type { ApiFetchOptions } from '../../services/apiClient'
import { Button, Card, FormFooter, FormHeader, SearchInput } from '../ui'
import { clearCalendarCache } from '../../services/calendarCache'
import { useTheme } from '../../state/theme'

type JobInfoCardProps = {
  job: Job
  apiState: ApiState
  apiFetch: (path: string, options?: ApiFetchOptions) => Promise<Response>
  token: string
  onUpdated: () => void
}

export function JobInfoCard({ job, apiState, apiFetch, token, onUpdated }: JobInfoCardProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: job.title ?? '',
    notes: job.notes ?? '',
  })
  const [statusSaving, setStatusSaving] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)

  const clientName = apiState.clients.find((c) => c.id === job.client_id)?.name
  const fieldName = apiState.fields.find((f) => f.id === job.field_id)?.name
  const serviceName = job.service_id
    ? apiState.services.find((s) => s.id === job.service_id)?.name
    : null

  const statusLabels: Record<string, string> = {
    planned: 'Planificado',
    in_progress: 'En progreso',
    done: 'Finalizado',
  }

  const handleStatusChange = async (nextStatus: 'planned' | 'in_progress' | 'done') => {
    if (statusSaving || job.status === nextStatus) return
    setStatusError(null)
    setStatusSaving(true)

    const nextDoneDate =
      nextStatus === 'done' ? new Date().toISOString().slice(0, 10) : null
    const res = await apiFetch(`/jobs/${job.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus, done_date: nextDoneDate }),
      token,
    })

    if (!res.ok) {
      const message = await res.text()
      setStatusError(message || 'No se pudo actualizar el estado')
      setStatusSaving(false)
      return
    }

    setStatusSaving(false)
    clearCalendarCache()
    onUpdated()
  }

  const handleSubmit = async () => {
    setError(null)
    setSaving(true)

    const res = await apiFetch(`/jobs/${job.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title.trim() || null,
        notes: form.notes.trim() || null,
      }),
      token,
    })

    if (!res.ok) {
      const message = await res.text()
      setError(message || 'No se pudo guardar')
      setSaving(false)
      return
    }

    setSaving(false)
    setEditing(false)
    clearCalendarCache()
    onUpdated()
  }

  if (editing) {
    return (
      <Card>
        <View style={styles.stack}>
          <FormHeader title="Editar trabajo" onCancel={() => setEditing(false)} />
          <SearchInput
            label="Titulo"
            value={form.title}
            onChange={(value) => setForm((prev) => ({ ...prev, title: value }))}
            placeholder="Ej: Lote Sur - Maiz"
          />
          <SearchInput
            label="Notas"
            value={form.notes}
            onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))}
            placeholder="Notas generales"
            multiline
          />
          <FormFooter submitting={saving} error={error} onSubmit={handleSubmit} />
        </View>
      </Card>
    )
  }

  return (
    <Card>
      <View style={styles.headerRow}>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{job.title || fieldName || 'Trabajo sin titulo'}</Text>
          <Text style={styles.subtitle}>{clientName} ? {fieldName}</Text>
          {serviceName ? <Text style={styles.subtitle}>{serviceName}</Text> : null}
        </View>
        <Button variant="ghost" onPress={() => setEditing(true)}>
          Editar
        </Button>
      </View>

      <View style={styles.statusBlock}>
        <Text style={styles.statusLabel}>Estado</Text>
        <View style={styles.statusRow}>
          {(['planned', 'in_progress', 'done'] as const).map((status) => (
            <Button
              key={status}
              variant={job.status === status ? 'primary' : 'outline'}
              onPress={() => handleStatusChange(status)}
              disabled={statusSaving}
            >
              {statusLabels[status]}
            </Button>
          ))}
        </View>
        {statusSaving ? (
          <Text style={styles.mutedText}>Actualizando estado...</Text>
        ) : null}
        {statusError ? <Text style={styles.errorText}>{statusError}</Text> : null}
      </View>

      <Text style={styles.metaText}>Creado {new Date(job.created_at).toLocaleDateString()}</Text>
      {job.notes ? <Text style={styles.notes}>{job.notes}</Text> : null}
    </Card>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
    },
    textBlock: {
      flex: 1,
      gap: 4,
    },
    title: {
      fontSize: theme.font.sizeLg,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
    },
    statusBlock: {
      marginTop: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    statusLabel: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    statusRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    mutedText: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
    },
    errorText: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.danger,
    },
    metaText: {
      marginTop: theme.spacing.md,
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
    },
    notes: {
      marginTop: theme.spacing.sm,
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
    },
    stack: {
      gap: theme.spacing.sm,
    },
  })
