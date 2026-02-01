import { StyleSheet, TextInput, View } from 'react-native'
import type { ReactNode } from 'react'
import { FormField } from './FormField'
import { useTheme } from '../../state/theme'

type SearchInputProps = {
  label?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  secureTextEntry?: boolean
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'url'
  multiline?: boolean
  icon?: ReactNode
}

export function SearchInput({
  label,
  value,
  onChange,
  placeholder,
  secureTextEntry,
  keyboardType,
  multiline,
  icon,
}: SearchInputProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)
  if (label) {
    return (
      <FormField label={label}>
        <View style={styles.container}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <TextInput
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.muted}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            multiline={multiline}
            style={[styles.input, multiline ? styles.multiline : null]}
          />
        </View>
      </FormField>
    )
  }

  return (
    <View style={styles.container}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline ? styles.multiline : null]}
      />
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    icon: {
      color: theme.colors.muted,
    },
    input: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      color: theme.colors.text,
      flex: 1,
    },
    multiline: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
  })
