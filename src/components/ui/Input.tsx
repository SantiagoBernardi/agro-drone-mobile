import { StyleSheet, TextInput, View } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'

type InputProps = {
  value: string
  onChangeText: (value: string) => void
  placeholder?: string
  secureTextEntry?: boolean
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'url'
  multiline?: boolean
  right?: ReactNode
}

export function Input({
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  multiline,
  right,
}: InputProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline ? styles.multiline : null]}
      />
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    input: {
      flex: 1,
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      color: theme.colors.text,
      textAlign: 'right',
    },
    multiline: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
    right: {
      marginLeft: theme.spacing.sm,
    },
  })
