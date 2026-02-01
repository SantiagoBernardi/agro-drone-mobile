import { StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import { useAuth } from '../state/auth'
import { Button, Card, FormFooter, Screen, SearchInput } from '../components/ui'
import { useTheme } from '../state/theme'
import { apiFetch } from '../services/apiClient'
import { Building2 } from 'lucide-react-native'

export function CompanySetupScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const { session, refreshUser, signOut } = useAuth()
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleCreate = async () => {
    setError(null)
    if (!companyName.trim()) {
      setError('Nombre requerido')
      return
    }
    if (!session?.access_token) {
      setError('Sesion invalida')
      return
    }
    setLoading(true)
    try {
      const res = await apiFetch('/auth/company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: companyName.trim() }),
        token: session.access_token,
      })
      if (!res.ok) {
        const message = await res.text()
        throw new Error(message || 'No se pudo crear la empresa')
      }
      await refreshUser()
      setCompanyName('')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen>
      <View style={styles.wrapper}>
        <Card style={styles.card}>
          <View style={styles.header}>
            <View style={styles.dot} />
            <Text style={styles.brand}>AgroDrone</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>MVP</Text>
            </View>
          </View>
          <Text style={styles.title}>Crear empresa</Text>
          <Text style={styles.subtitle}>
            Para empezar, crea tu empresa y asignala a tu cuenta.
          </Text>
          <View style={styles.form}>
            <SearchInput
              value={companyName}
              onChange={setCompanyName}
              placeholder="Nombre de la empresa"
              icon={<Building2 size={16} color={theme.colors.muted} />}
            />
            <FormFooter
              submitting={loading}
              error={error}
              onSubmit={handleCreate}
              submitLabel="Crear"
              submittingLabel="Creando..."
            />
            <Button variant="ghost" onPress={signOut}>
              Cerrar sesion
            </Button>
          </View>
        </Card>
      </View>
    </Screen>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    wrapper: {
      paddingHorizontal: 20,
      paddingVertical: 56,
      alignItems: 'center',
    },
    card: {
      width: '100%',
      maxWidth: 420,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    dot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: theme.colors.brand,
      shadowColor: theme.colors.brand,
      shadowOpacity: 0.12,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 0 },
    },
    brand: {
      fontSize: theme.font.sizeLg,
      fontFamily: theme.font.familyDisplay,
      color: theme.colors.text,
    },
    badge: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    badgeText: {
      fontSize: 11,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.muted,
    },
    title: {
      marginTop: 16,
      fontSize: 22,
      fontFamily: theme.font.familyDisplay,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      color: theme.colors.muted,
      marginTop: 4,
    },
    form: {
      marginTop: 24,
      gap: 12,
    },
  })
