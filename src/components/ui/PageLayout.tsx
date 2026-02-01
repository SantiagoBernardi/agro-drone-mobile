import { StyleSheet, View } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'

type PageLayoutProps = {
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const widths = {
  sm: 520,
  md: 720,
  lg: 920,
}

export function PageLayout({ children, size = 'lg' }: PageLayoutProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <View style={[styles.container, { maxWidth: widths[size] }]}>{children}</View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      width: '100%',
      alignSelf: 'center',
      paddingHorizontal: 20,
      paddingTop: 24,
      paddingBottom: 40,
      gap: 28,
    },
  })
