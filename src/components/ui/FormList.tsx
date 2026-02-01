import { StyleSheet, View } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'

type FormListProps = {
  children: ReactNode
  style?: object
}

export function FormList({ children, style }: FormListProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return <View style={[styles.container, style]}>{children}</View>
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      overflow: 'hidden',
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
  })
