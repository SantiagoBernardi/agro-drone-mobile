import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'
import { ChevronDown } from 'lucide-react-native'
import { Touchable } from './Touchable'

type Option = {
  label: string
  value: string
}

type FilterDropdownProps = {
  label: string
  valueLabel: string
  icon?: ReactNode
  open: boolean
  onToggle: () => void
  options: Option[]
  value: string
  onSelect: (value: string) => void
  action?: ReactNode
  emptyLabel?: string
}

export function FilterDropdown({
  label,
  valueLabel,
  icon,
  open,
  onToggle,
  options,
  value,
  onSelect,
  action,
  emptyLabel = 'Seleccionar',
}: FilterDropdownProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  const list = [{ label: emptyLabel, value: '' }, ...options]

  return (
    <View style={styles.container}>
      <Touchable style={[styles.row, action ? styles.rowWithAction : null]} onPress={onToggle}>
        <View style={styles.labelRow}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text style={styles.label}>{label}</Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={styles.value}>{valueLabel}</Text>
          <ChevronDown size={16} color={theme.colors.muted} style={open ? styles.chevronOpen : null} />
        </View>
      </Touchable>
      {action ? <View style={styles.action}>{action}</View> : null}

      <Modal transparent visible={open} animationType="fade" onRequestClose={onToggle}>
        <Pressable style={styles.backdrop} onPress={onToggle} />
        <View style={styles.panel}>
          <FlatList
            data={list}
            keyExtractor={(item) => item.value || 'empty'}
            renderItem={({ item }) => {
              const isActive = item.value === value
              return (
                <Touchable
                  style={[styles.option, isActive ? styles.optionActive : null]}
                  onPress={() => {
                    onSelect(item.value)
                    onToggle()
                  }}
                >
                  <Text style={[styles.optionText, isActive ? styles.optionTextActive : null]}>
                    {item.label}
                  </Text>
                  {isActive ? <Text style={styles.dot}>?</Text> : null}
                </Touchable>
              )
            }}
          />
        </View>
      </Modal>
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      position: 'relative',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 16,
    },
    rowWithAction: {
      paddingRight: 64,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    label: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightMedium,
      color: theme.colors.text,
    },
    valueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    value: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    chevronOpen: {
      transform: [{ rotate: '180deg' }],
    },
    icon: {
      color: theme.colors.muted,
    },
    action: {
      position: 'absolute',
      right: 16,
      top: '50%',
      transform: [{ translateY: -12 }],
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.28)',
    },
    panel: {
      marginHorizontal: 20,
      marginTop: 120,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      padding: 8,
      shadowColor: theme.shadow.color,
      shadowOpacity: theme.shadow.opacity,
      shadowRadius: theme.shadow.radius,
      shadowOffset: { width: 0, height: theme.shadow.offsetY },
      elevation: 3,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: theme.radius.md,
    },
    optionActive: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    optionText: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      color: theme.colors.muted,
    },
    optionTextActive: {
      color: theme.colors.text,
    },
    dot: {
      color: theme.colors.brand,
      fontSize: 14,
    },
  })
