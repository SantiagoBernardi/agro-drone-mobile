import { StyleSheet, View } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'

type CardProps = {
  children: ReactNode
  style?: object
}

export function Card({ children, style }: CardProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  return <View style={[styles.card, style]}>{children}</View>
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 20,
      shadowColor: theme.shadow.color,
      shadowOpacity: theme.shadow.opacity,
      shadowRadius: theme.shadow.radius,
      shadowOffset: { width: 0, height: theme.shadow.offsetY },
      elevation: 2,
    },
  })
