import { Modal, Platform, StyleSheet, Text, View } from 'react-native'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useTheme } from '../../state/theme'
import { Touchable } from './Touchable'

type DateFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  icon?: ReactNode
}

export function DateField({
  label,
  value,
  onChange,
  placeholder = 'YYYY-MM-DD',
  icon,
}: DateFieldProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  const [open, setOpen] = useState(false)
  const parsedDate = useMemo(() => {
    if (!value) return new Date()
    const next = new Date(value)
    return Number.isNaN(next.getTime()) ? new Date() : next
  }, [value])
  const [selectedDate, setSelectedDate] = useState(parsedDate)

  useEffect(() => {
    setSelectedDate(parsedDate)
  }, [parsedDate])

  const applyDate = (nextDate: Date) => {
    setSelectedDate(nextDate)
    onChange(nextDate.toISOString().slice(0, 10))
  }

  const handleChange = (_event: DateTimePickerEvent, nextDate?: Date) => {
    if (Platform.OS === 'android') {
      setOpen(false)
      if (nextDate) applyDate(nextDate)
      return
    }

    if (nextDate) applyDate(nextDate)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Touchable style={styles.row} onPress={() => setOpen(true)}>
        <Text style={[styles.input, !value ? styles.placeholder : null]}>
          {value || placeholder}
        </Text>
        {icon ? <View style={styles.icon}>{icon}</View> : null}
      </Touchable>
      {Platform.OS === 'android' && open ? (
        <DateTimePicker value={selectedDate} mode="date" display="default" onChange={handleChange} />
      ) : null}
      {Platform.OS === 'ios' ? (
        <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
          <View style={styles.backdrop}>
            <View style={styles.pickerCard}>
              <DateTimePicker value={selectedDate} mode="date" display="spinner" onChange={handleChange} />
              <Touchable style={styles.doneButton} onPress={() => setOpen(false)}>
                <Text style={styles.doneText}>Listo</Text>
              </Touchable>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    label: {
      fontSize: 10,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      textTransform: 'uppercase',
      letterSpacing: 2,
      color: theme.colors.muted,
    },
    row: {
      marginTop: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    input: {
      flex: 1,
      fontSize: theme.font.sizeXs,
      fontFamily: theme.font.familyBase,
      color: theme.colors.text,
    },
    placeholder: {
      color: theme.colors.muted,
    },
    icon: {
      color: theme.colors.muted,
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.3)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    pickerCard: {
      width: '100%',
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingVertical: 12,
      paddingHorizontal: 12,
    },
    doneButton: {
      alignSelf: 'flex-end',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 999,
      backgroundColor: theme.colors.brand,
      marginTop: 8,
    },
    doneText: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: '#FFFFFF',
    },
  })
