import { StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import type { ApiState, Job, JobRun, JobRunPilot, JobRunProduct } from '../../types'
import type { ApiFetchOptions } from '../../services/apiClient'
import { Button, Card, DateField, SearchInput } from '../ui'
import { JobRunCard } from './JobRunCard'
import { useTheme } from '../../state/theme'

type JobRunsListProps = {
  job: Job
  runs: JobRun[]
  runPilots: JobRunPilot[]
  runProducts: JobRunProduct[]
  apiState: ApiState
  apiFetch: (path: string, options?: ApiFetchOptions) => Promise<Response>
  token: string
  onUpdated: () => void
}

export function JobRunsList({
  job,
  runs,
  runPilots,
  runProducts,
  apiState,
  apiFetch,
  token,
  onUpdated,
}: JobRunsListProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    hectares_done: '',
    weather_summary: '',
    notes: '',
  })
  const [error, setError] = useState<string | null>(null)

  const totalHectares = runs.reduce((sum, run) => sum + (run.hectares_done || 0), 0)

  const handleSubmit = async () => {
    setError(null)

    if (!form.date || !form.hectares_done) {
      setError('Completa fecha y hectareas')
      return
    }

    const res = await apiFetch('/job-runs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_id: job.id,
        date: form.date,
        hectares_done: Number(form.hectares_done),
        weather_summary: form.weather_summary || undefined,
        notes: form.notes || undefined,
      }),
      token,
    })

    if (!res.ok) {
      const message = await res.text()
      setError(message || 'No se pudo crear la ejecucion')
      return
    }

    setForm({
      date: new Date().toISOString().slice(0, 10),
      hectares_done: '',
      weather_summary: '',
      notes: '',
    })
    setShowForm(false)
    onUpdated()
  }

  const getPilotsForRun = (runId: string) => runPilots.filter((p) => p.run_id === runId)
  const getProductsForRun = (runId: string) => runProducts.filter((p) => p.run_id === runId)

  return (
    <Card>
      <View style={styles.header}>
        <View>
          <Text style={styles.label}>Ejecuciones</Text>
          <Text style={styles.total}>{totalHectares} ha</Text>
        </View>
        <Button variant="ghost" onPress={() => setShowForm((prev) => !prev)}>
          {showForm ? 'Cancelar' : '+ Agregar'}
        </Button>
      </View>

      {showForm ? (
        <View style={styles.form}>
          <Text style={styles.formTitle}>Nueva ejecucion</Text>
          <DateField
            label="Fecha"
            value={form.date}
            onChange={(value) => setForm((prev) => ({ ...prev, date: value }))}
          />
          <SearchInput
            label="Hectareas"
            value={form.hectares_done}
            onChange={(value) => setForm((prev) => ({ ...prev, hectares_done: value }))}
            placeholder="50"
          />
          <SearchInput
            label="Clima"
            value={form.weather_summary}
            onChange={(value) => setForm((prev) => ({ ...prev, weather_summary: value }))}
            placeholder="Ej: Soleado, 25C"
          />
          <SearchInput
            label="Notas"
            value={form.notes}
            onChange={(value) => setForm((prev) => ({ ...prev, notes: value }))}
            placeholder="Observaciones"
            multiline
          />
          <View style={styles.formFooter}>
            <Button onPress={handleSubmit}>Guardar</Button>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        </View>
      ) : null}

      <View style={styles.list}>
        {runs.length === 0 && !showForm ? (
          <Text style={styles.muted}>No hay ejecuciones registradas.</Text>
        ) : null}
        {runs.map((run) => (
          <JobRunCard
            key={run.id}
            run={run}
            jobId={job.id}
            pilots={getPilotsForRun(run.id)}
            products={getProductsForRun(run.id)}
            apiState={apiState}
            apiFetch={apiFetch}
            token={token}
            onUpdated={onUpdated}
          />
        ))}
      </View>
    </Card>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    label: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    total: {
      fontSize: theme.font.sizeXl,
      color: theme.colors.text,
      fontWeight: theme.font.weightBold,
    },
    form: {
      marginTop: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    formTitle: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    formFooter: {
      gap: theme.spacing.sm,
    },
    error: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.danger,
    },
    list: {
      marginTop: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    muted: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
    },
  })
