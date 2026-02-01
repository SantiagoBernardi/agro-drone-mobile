import { StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../state/theme'
import { Button } from './Button'

type FormFooterProps = {
  submitting: boolean
  error?: string | null
  submitLabel?: string
  submittingLabel?: string
  onSubmit?: () => void
}

export function FormFooter({
  submitting,
  error,
  submitLabel = 'Crear',
  submittingLabel = 'Creando...',
  onSubmit,
}: FormFooterProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <View style={styles.container}>
      <Button onPress={onSubmit} disabled={submitting} style={styles.button}>
        {submitting ? submittingLabel : submitLabel}
      </Button>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      gap: theme.spacing.sm,
      paddingTop: 8,
    },
    button: {
      width: '100%',
      borderRadius: 999,
      paddingVertical: 12,
    },
    error: {
      fontSize: theme.font.sizeXs,
      fontFamily: theme.font.familyBase,
      color: theme.colors.danger,
    },
  })
