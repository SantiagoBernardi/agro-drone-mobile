import { StyleSheet, Text, View } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'

type FormFieldProps = {
  label: string
  error?: string | null
  helper?: string
  children: ReactNode
}

export function FormField({ label, error, helper, children }: FormFieldProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.value}>{children}</View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      gap: 6,
    },
    label: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    value: {
      width: '100%',
    },
    helper: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontFamily: theme.font.familyBase,
    },
    error: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.danger,
      fontFamily: theme.font.familyBase,
    },
  })
