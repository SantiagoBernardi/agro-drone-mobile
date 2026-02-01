import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'

type ScreenProps = {
  children: ReactNode
  scroll?: boolean
  footer?: ReactNode
  contentStyle?: object
  header?: ReactNode
}

export function Screen({ children, scroll = true, footer, contentStyle, header }: ScreenProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  if (scroll) {
    return (
      <SafeAreaView style={styles.safe}>
        {header}
        <ScrollView contentContainerStyle={[styles.scroll, contentStyle]}>{children}</ScrollView>
        {footer}
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      {header}
      <View style={[styles.scroll, contentStyle]}>{children}</View>
      {footer}
    </SafeAreaView>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scroll: {
      gap: 16,
    },
  })
