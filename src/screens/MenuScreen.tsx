import { StyleSheet, Text, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../navigation/types'
import { Button, HeaderBar, Screen, SectionTitle } from '../components/ui'
import { useTheme } from '../state/theme'
import { useAuth } from '../state/auth'

export function MenuScreen() {
  const { theme, darkMode, toggleTheme } = useTheme()
  const styles = makeStyles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()
  const { signOut } = useAuth()

  return (
    <Screen>
      <HeaderBar
        title="Menu"
        showBack
        onBack={() => navigation.goBack()}
        onToggleTheme={toggleTheme}
        darkMode={darkMode}
        onLogout={signOut}
      />
      <SectionTitle>Menu</SectionTitle>
      <View style={styles.block}>
        <Text style={styles.label}>Crear</Text>
        <View style={styles.grid}>
          <Button variant="outline" onPress={() => navigation.navigate('JobsSearch')}>
            Buscar trabajos
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('NewJob')}>
            Nuevo trabajo
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('NewClient')}>
            Nuevo cliente
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('NewField')}>
            Nuevo campo
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('NewService')}>
            Nuevo servicio
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('NewPilot')}>
            Nuevo piloto
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('NewProduct')}>
            Nuevo producto
          </Button>
        </View>
      </View>
      <View style={styles.block}>
        <Text style={styles.label}>Gestion</Text>
        <View style={styles.grid}>
          <Button variant="outline" onPress={() => navigation.navigate('Clients')}>
            Clientes
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('Fields')}>
            Campos
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('Services')}>
            Servicios
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('Pilots')}>
            Pilotos
          </Button>
          <Button variant="outline" onPress={() => navigation.navigate('Products')}>
            Productos
          </Button>
        </View>
      </View>
    </Screen>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    block: {
      gap: theme.spacing.sm,
    },
    label: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    grid: {
      gap: theme.spacing.sm,
    },
  })
