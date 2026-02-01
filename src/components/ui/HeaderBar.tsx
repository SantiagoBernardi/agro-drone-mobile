import { StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, LogOut, Menu, Moon, Sun } from 'lucide-react-native'
import { useTheme } from '../../state/theme'
import { Touchable } from './Touchable'

type HeaderBarProps = {
  title?: string
  showBack?: boolean
  onBack?: () => void
  onMenu?: () => void
  onLogout?: () => void
  onToggleTheme?: () => void
  darkMode?: boolean
}

export function HeaderBar({
  title,
  showBack,
  onBack,
  onMenu,
  onLogout,
  onToggleTheme,
  darkMode,
}: HeaderBarProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {showBack ? (
          <Touchable onPress={onBack} style={styles.iconButton}>
            <ArrowLeft size={18} color={theme.colors.text} />
          </Touchable>
        ) : null}
        {onMenu ? (
          <Touchable onPress={onMenu} style={styles.iconButton}>
            <Menu size={18} color={theme.colors.text} />
          </Touchable>
        ) : null}
      </View>
      {title ? <Text style={styles.title}>{title}</Text> : <View />}
      <View style={styles.right}>
        {onToggleTheme ? (
          <Touchable onPress={onToggleTheme} style={styles.iconButton}>
            {darkMode ? (
              <Sun size={18} color={theme.colors.text} />
            ) : (
              <Moon size={18} color={theme.colors.text} />
            )}
          </Touchable>
        ) : null}
        {onLogout ? (
          <Touchable onPress={onLogout} style={styles.iconButton}>
            <LogOut size={18} color={theme.colors.text} />
          </Touchable>
        ) : null}
      </View>
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.background,
    },
    left: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      alignItems: 'center',
      minWidth: 60,
    },
    right: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      alignItems: 'center',
      minWidth: 60,
      justifyContent: 'flex-end',
    },
    title: {
      fontSize: theme.font.sizeLg,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
    },
  })
