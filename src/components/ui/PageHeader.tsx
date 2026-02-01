import { StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../state/theme'
import { Button } from './Button'

type PageHeaderProps = {
  onLogout?: () => void
  darkMode?: boolean
  onToggleTheme?: () => void
  showBack?: boolean
  onBack?: () => void
  onOpenMenu?: () => void
}

export function PageHeader({
  onLogout,
  darkMode,
  onToggleTheme,
  showBack,
  onBack,
  onOpenMenu,
}: PageHeaderProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {showBack ? (
          <Button variant="ghost" onPress={onBack}>
            Volver
          </Button>
        ) : (
          <View style={styles.brandRow}>
            <View style={styles.dot} />
            <Text style={styles.brand}>AgroDrone</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>MVP</Text>
            </View>
          </View>
        )}
      </View>
      <View style={styles.actions}>
        {onOpenMenu ? (
          <Button variant="ghost" onPress={onOpenMenu}>
            <View style={styles.menuIcon}>
              <View style={styles.menuLine} />
              <View style={[styles.menuLine, styles.menuLineMid]} />
              <View style={[styles.menuLine, styles.menuLineShort]} />
            </View>
          </Button>
        ) : null}
        {onToggleTheme && darkMode !== undefined ? (
          <Button variant="ghost" onPress={onToggleTheme}>
            {darkMode ? 'Modo dia' : 'Modo noche'}
          </Button>
        ) : null}
        {onLogout ? (
          <Button variant="ghost" onPress={onLogout}>
            Salir
          </Button>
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
      justifyContent: 'center',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 2,
    },
    left: {
      flex: 1,
      alignItems: 'center',
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.colors.brand,
      shadowColor: theme.colors.brand,
      shadowOpacity: 0.12,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 0 },
    },
    brand: {
      fontSize: theme.font.sizeMd,
      fontFamily: theme.font.familyDisplay,
      color: theme.colors.text,
    },
    badge: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 1,
    },
    badgeText: {
      fontSize: 10,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.muted,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      position: 'absolute',
      right: 12,
    },
    menuIcon: {
      width: 20,
      height: 14,
      justifyContent: 'center',
      gap: 4,
    },
    menuLine: {
      height: 2,
      backgroundColor: theme.colors.text,
      borderRadius: 999,
    },
    menuLineMid: {
      width: '100%',
    },
    menuLineShort: {
      width: 12,
    },
  })
