import { StyleSheet, Text } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'

type SectionTitleProps = {
  children: ReactNode
}

export function SectionTitle({ children }: SectionTitleProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  return <Text style={styles.title}>{children}</Text>
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    title: {
      fontSize: theme.font.sizeLg,
      color: theme.colors.text,
      fontFamily: theme.font.familyDisplay,
      fontWeight: theme.font.weightSemibold,
    },
  })
