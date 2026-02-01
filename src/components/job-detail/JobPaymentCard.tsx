import { Alert, StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import type { Job, Payment } from '../../types'
import { Button, Card, DateField, SearchInput } from '../ui'
import { useTheme } from '../../state/theme'
import type { ApiFetchOptions } from '../../services/apiClient'

type JobPaymentCardProps = {
  job: Job
  payment: Payment | null
  apiFetch: (path: string, options?: ApiFetchOptions) => Promise<Response>
  token: string
  onUpdated: () => void
}

export function JobPaymentCard({ job, payment, apiFetch, token, onUpdated }: JobPaymentCardProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const [editingPayment, setEditingPayment] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [invoiceForm, setInvoiceForm] = useState({
    invoiced_date: job.invoiced_date || new Date().toISOString().slice(0, 10),
    invoice_url: job.invoice_url || '',
  })
  const [paymentForm, setPaymentForm] = useState({
    paid_date: payment?.paid_date || new Date().toISOString().slice(0, 10),
    receipt_url: payment?.receipt_url || '',
  })

  const handleSaveInvoice = async () => {
    setError(null)

    if (!invoiceForm.invoiced_date) {
      setError('Completa la fecha de facturacion')
      return
    }

    const res = await apiFetch(`/jobs/${job.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invoiced: true,
        invoiced_date: invoiceForm.invoiced_date,
        invoice_url: invoiceForm.invoice_url || null,
      }),
      token,
    })

    if (!res.ok) {
      setError('No se pudo guardar')
      return
    }

    setEditingInvoice(false)
    onUpdated()
  }

  const handleRemoveInvoice = () => {
    Alert.alert('Quitar facturacion', 'Quitar la facturacion?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          await apiFetch(`/jobs/${job.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              invoiced: false,
              invoiced_date: null,
              invoice_url: null,
            }),
            token,
          })
          onUpdated()
        },
      },
    ])
  }

  const handleSavePayment = async () => {
    setError(null)

    if (!paymentForm.paid_date) {
      setError('Completa la fecha de pago')
      return
    }

    const res = await apiFetch(payment ? `/payments/${payment.id}` : '/payments', {
      method: payment ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_id: job.id,
        paid_date: paymentForm.paid_date,
        receipt_url: paymentForm.receipt_url || undefined,
      }),
      token,
    })

    if (!res.ok) {
      const message = await res.text()
      setError(message || 'No se pudo guardar el pago')
      return
    }

    setEditingPayment(false)
    onUpdated()
  }

  const handleDeletePayment = () => {
    if (!payment) return
    Alert.alert('Eliminar pago', 'Eliminar el registro de pago?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await apiFetch(`/payments/${payment.id}`, { method: 'DELETE', token })
          onUpdated()
        },
      },
    ])
  }

  return (
    <Card>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Facturacion</Text>
        <Button variant="ghost" onPress={() => setEditingInvoice((prev) => !prev)}>
          {editingInvoice ? 'Cancelar' : job.invoiced ? 'Editar' : 'Facturar'}
        </Button>
      </View>

      {!editingInvoice && job.invoiced ? (
        <View style={styles.block}>
          <Text style={styles.text}>Facturado el {job.invoiced_date}</Text>
          {job.invoice_url ? (
            <Text style={styles.link}>{job.invoice_url}</Text>
          ) : null}
        </View>
      ) : null}

      {!editingInvoice && !job.invoiced ? (
        <Text style={styles.muted}>Sin facturar</Text>
      ) : null}

      {editingInvoice ? (
        <View style={styles.form}>
          <DateField
            label="Fecha de facturacion"
            value={invoiceForm.invoiced_date}
            onChange={(value) => setInvoiceForm((prev) => ({ ...prev, invoiced_date: value }))}
          />
          <SearchInput
            label="URL de la factura"
            value={invoiceForm.invoice_url}
            onChange={(value) => setInvoiceForm((prev) => ({ ...prev, invoice_url: value }))}
            placeholder="https://..."
          />
          <View style={styles.actionRow}>
            <Button onPress={handleSaveInvoice}>Guardar</Button>
            {job.invoiced ? (
              <Button variant="ghost" onPress={handleRemoveInvoice}>
                Quitar
              </Button>
            ) : null}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Pago</Text>
        <Button variant="ghost" onPress={() => setEditingPayment((prev) => !prev)}>
          {editingPayment ? 'Cancelar' : payment ? 'Editar' : 'Registrar'}
        </Button>
      </View>

      {!editingPayment && payment ? (
        <View style={styles.block}>
          <Text style={styles.text}>Pagado el {payment.paid_date}</Text>
          {payment.receipt_url ? (
            <Text style={styles.link}>{payment.receipt_url}</Text>
          ) : null}
        </View>
      ) : null}

      {!editingPayment && !payment ? (
        <Text style={styles.muted}>Sin pago registrado</Text>
      ) : null}

      {editingPayment ? (
        <View style={styles.form}>
          <DateField
            label="Fecha de pago"
            value={paymentForm.paid_date}
            onChange={(value) => setPaymentForm((prev) => ({ ...prev, paid_date: value }))}
          />
          <SearchInput
            label="URL del comprobante"
            value={paymentForm.receipt_url}
            onChange={(value) => setPaymentForm((prev) => ({ ...prev, receipt_url: value }))}
            placeholder="https://..."
          />
          <View style={styles.actionRow}>
            <Button onPress={handleSavePayment}>Guardar</Button>
            {payment ? (
              <Button variant="ghost" onPress={handleDeletePayment}>
                Eliminar
              </Button>
            ) : null}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      ) : null}
    </Card>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: theme.spacing.md,
    },
    sectionTitle: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    block: {
      marginTop: theme.spacing.sm,
    },
    text: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.text,
    },
    link: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.brand,
      marginTop: 4,
    },
    muted: {
      marginTop: theme.spacing.sm,
      fontSize: theme.font.sizeSm,
      color: theme.colors.muted,
    },
    form: {
      gap: theme.spacing.sm,
      marginTop: theme.spacing.sm,
    },
    actionRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      flexWrap: 'wrap',
    },
    error: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.danger,
    },
  })
