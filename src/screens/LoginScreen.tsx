import { StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import { useAuth } from '../state/auth'
import { Card, FormFooter, Screen, SearchInput } from '../components/ui'
import { useTheme } from '../state/theme'
import { Lock, Mail } from 'lucide-react-native'

export function LoginScreen() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError(null)
    setLoading(true)
    try {
      await signIn(email.trim(), password)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login fallido'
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
          <Text style={styles.title}>Ingresar</Text>
          <Text style={styles.subtitle}>Accede con tu cuenta para seguir.</Text>
          <View style={styles.form}>
            <SearchInput
              value={email}
              onChange={setEmail}
              placeholder="tu@email.com"
              keyboardType="email-address"
              icon={<Mail size={16} color={theme.colors.muted} />}
            />
            <SearchInput
              value={password}
              onChange={setPassword}
              placeholder="????????"
              secureTextEntry
              icon={<Lock size={16} color={theme.colors.muted} />}
            />
            <FormFooter
              submitting={loading}
              error={error}
              onSubmit={handleLogin}
              submitLabel="Entrar"
            />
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
