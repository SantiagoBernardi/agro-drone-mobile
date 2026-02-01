import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import { useTheme } from '../../state/theme'
import { Button } from './Button'
import { Touchable } from './Touchable'

type Option = {
  label: string
  value: string
}

type SelectFieldProps = {
  label: string
  value: string
  placeholder?: string
  options: Option[]
  onSelect: (value: string) => void
  actionLabel?: string
  onAction?: () => void
}

export function SelectField({
  label,
  value,
  placeholder = 'Seleccionar',
  options,
  onSelect,
  actionLabel = 'Crear',
  onAction,
}: SelectFieldProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const [open, setOpen] = useState(false)

  const activeLabel = options.find((option) => option.value === value)?.label

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Touchable onPress={() => setOpen(true)} style={styles.field}>
        <Text style={styles.valueText}>{activeLabel || placeholder}</Text>
      </Touchable>
      <Modal animationType="slide" transparent visible={open} onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{label}</Text>
            {onAction ? (
              <Button variant="ghost" onPress={onAction}>
                {actionLabel}
              </Button>
            ) : null}
          </View>
          <FlatList
            data={[{ label: placeholder, value: '' }, ...options]}
            keyExtractor={(item) => item.value || 'empty'}
            renderItem={({ item }) => (
              <Touchable
                style={styles.option}
                onPress={() => {
                  onSelect(item.value)
                  setOpen(false)
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    item.value === value ? styles.optionActive : null,
                  ]}
                >
                  {item.label}
                </Text>
              </Touchable>
            )}
          />
        </View>
      </Modal>
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      gap: 6,
    },
    label: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
    },
    field: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      backgroundColor: theme.colors.surface,
    },
    valueText: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.text,
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.35)',
    },
    modal: {
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.lg,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      maxHeight: '70%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    modalTitle: {
      fontSize: theme.font.sizeLg,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.text,
    },
    option: {
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    optionText: {
      fontSize: theme.font.sizeSm,
      color: theme.colors.text,
    },
    optionActive: {
      color: theme.colors.brand,
      fontWeight: theme.font.weightSemibold,
    },
  })
