import { StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../state/theme'

type EmptyStateProps = {
  message?: string
}

export function EmptyState({ message = 'No hay datos' }: EmptyStateProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      paddingVertical: theme.spacing.sm,
    },
    text: {
      color: theme.colors.muted,
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
    },
  })
