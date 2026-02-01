import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../state/theme'
import { Button } from './Button'
import { useMenu } from '../../state/menu'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { AppStackParamList } from '../../navigation/types'

export function MenuOverlay() {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const { open, closeMenu } = useMenu()
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>()

  const go = (screen: keyof AppStackParamList) => {
    closeMenu()
    navigation.navigate(screen)
  }

  return (
    <Modal transparent visible={open} animationType="fade" onRequestClose={closeMenu}>
      <Pressable style={styles.backdrop} onPress={closeMenu} />
      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Menu</Text>
          <Button variant="ghost" onPress={closeMenu}>
            Cerrar
          </Button>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Crear</Text>
          <View style={styles.list}>
            <Button variant="ghost" onPress={() => go('JobsSearch')}>
              Buscar trabajos
            </Button>
            <Button variant="ghost" onPress={() => go('NewJob')}>
              Nuevo trabajo
            </Button>
            <Button variant="ghost" onPress={() => go('NewClient')}>
              Nuevo cliente
            </Button>
            <Button variant="ghost" onPress={() => go('NewField')}>
              Nuevo campo
            </Button>
            <Button variant="ghost" onPress={() => go('NewService')}>
              Nuevo servicio
            </Button>
            <Button variant="ghost" onPress={() => go('NewPilot')}>
              Nuevo piloto
            </Button>
            <Button variant="ghost" onPress={() => go('NewProduct')}>
              Nuevo producto
            </Button>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Gestion</Text>
          <View style={styles.list}>
            <Button variant="ghost" onPress={() => go('Clients')}>
              Clientes
            </Button>
            <Button variant="ghost" onPress={() => go('Fields')}>
              Campos
            </Button>
            <Button variant="ghost" onPress={() => go('Services')}>
              Servicios
            </Button>
            <Button variant="ghost" onPress={() => go('Pilots')}>
              Pilotos
            </Button>
            <Button variant="ghost" onPress={() => go('Products')}>
              Productos
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    panel: {
      position: 'absolute',
      right: 0,
      top: 0,
      bottom: 0,
      width: 288,
      backgroundColor: theme.colors.surface,
      borderLeftWidth: 1,
      borderLeftColor: theme.colors.border,
      padding: 20,
    },
    panelHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    panelTitle: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    section: {
      marginTop: 24,
      gap: 8,
    },
    sectionLabel: {
      fontSize: theme.font.sizeXs,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.muted,
      textTransform: 'uppercase',
      letterSpacing: 2,
    },
    list: {
      gap: 8,
    },
  })
