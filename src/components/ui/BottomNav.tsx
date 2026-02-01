import { StyleSheet, Text, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../../navigation/types'
import { useTheme } from '../../state/theme'
import { useMenu } from '../../state/menu'
import { ArrowLeft, LayoutDashboard, Map, Menu, Plus, Search, User } from 'lucide-react-native'
import { Touchable } from './Touchable'

type BottomNavProps = {
  active?: 'dashboard' | 'map' | 'create' | 'search' | 'profile'
}

export function BottomNav({ active }: BottomNavProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const { openMenu } = useMenu()
  const canGoBack = navigation.canGoBack()

  return (
    <>
      <View style={styles.bottomNav}>
        <View style={styles.bottomNavInner}>
          <Touchable
            style={styles.navItem}
            onPress={() => navigation.navigate('Dashboard')}
          >
            <LayoutDashboard
              size={18}
              color={active === 'dashboard' ? theme.colors.brand : theme.colors.muted}
            />
            <Text style={[styles.navLabel, active === 'dashboard' ? styles.navLabelActive : null]}>
              Panel
            </Text>
          </Touchable>
          <Touchable style={styles.navItem}>
            <Map size={18} color={theme.colors.muted} />
            <Text style={styles.navLabel}>Mapa</Text>
          </Touchable>
          <View style={styles.navCreate}>
            <Touchable
              style={styles.navCreateButton}
              onPress={() => navigation.navigate('NewJob')}
            >
              <Plus size={26} color="#FFFFFF" />
            </Touchable>
            <Text style={styles.navCreateLabel}>Crear</Text>
          </View>
          <Touchable
            style={styles.navItem}
            onPress={() => navigation.navigate('JobsSearch')}
          >
            <Search size={18} color={theme.colors.muted} />
            <Text style={styles.navLabel}>Buscar</Text>
          </Touchable>
          <Touchable style={styles.navItem}>
            <User size={18} color={theme.colors.muted} />
            <Text style={styles.navLabel}>Perfil</Text>
          </Touchable>
        </View>
      </View>
      {canGoBack ? (
        <Touchable style={styles.backFab} onPress={() => navigation.goBack()}>
          <ArrowLeft size={16} color="#FFFFFF" />
          <Text style={styles.backFabLabel}>Volver</Text>
        </Touchable>
      ) : null}
      <Touchable style={styles.menuFab} onPress={openMenu}>
        <Menu size={18} color="#FFFFFF" />
      </Touchable>
    </>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    bottomNav: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingBottom: 24,
      paddingTop: 8,
      shadowColor: 'rgba(15, 23, 42, 0.08)',
      shadowOpacity: 1,
      shadowRadius: 15,
      shadowOffset: { width: 0, height: -12 },
      elevation: 10,
    },
    bottomNavInner: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      paddingHorizontal: 20,
    },
    navItem: {
      alignItems: 'center',
      gap: 4,
    },
    navLabel: {
      fontSize: 10,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.muted,
    },
    navLabelActive: {
      color: theme.colors.brand,
    },
    navCreate: {
      alignItems: 'center',
      marginTop: -24,
      gap: 4,
    },
    navCreateButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.colors.brand,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: 'rgba(31, 176, 107, 0.32)',
      shadowOpacity: 1,
      shadowRadius: 15,
      shadowOffset: { width: 0, height: 18 },
      borderWidth: 4,
      borderColor: theme.colors.surface,
    },
    navCreateLabel: {
      fontSize: 10,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.brand,
    },
    menuFab: {
      position: 'absolute',
      right: 18,
      bottom: 70,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.brand,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: 'rgba(31, 176, 107, 0.28)',
      shadowOpacity: 1,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 12 },
      borderWidth: 3,
      borderColor: theme.colors.surface,
      zIndex: 5,
    },
    backFab: {
      position: 'absolute',
      left: 18,
      bottom: 70,
      paddingHorizontal: 10,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.brand,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 6,
      shadowColor: 'rgba(31, 176, 107, 0.28)',
      shadowOpacity: 1,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 12 },
      borderWidth: 3,
      borderColor: theme.colors.surface,
      zIndex: 5,
    },
    backFabLabel: {
      fontSize: 10,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: '#FFFFFF',
    },
  })
