import { StyleSheet, Text, ViewStyle } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../../state/theme'
import { Touchable } from './Touchable'

type ButtonProps = {
  children: ReactNode
  onPress?: () => void
  variant?: 'primary' | 'ghost'
  disabled?: boolean
  style?: ViewStyle
}

export function Button({
  children,
  onPress,
  variant = 'primary',
  disabled,
  style,
}: ButtonProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, styles[variant], disabled ? styles.disabled : null, style]}
      pressedStyle={styles.pressed}
    >
      <Text style={[styles.text, styles[`text_${variant}`]]}>{children}</Text>
    </Touchable>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    base: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primary: {
      backgroundColor: theme.colors.brand,
      shadowColor: theme.shadow.color,
      shadowOpacity: theme.shadow.opacity,
      shadowRadius: theme.shadow.radius,
      shadowOffset: { width: 0, height: theme.shadow.offsetY },
      elevation: 2,
    },
    ghost: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.sm,
    },
    text: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
    },
    text_primary: {
      color: '#FFFFFF',
    },
    text_ghost: {
      color: theme.colors.muted,
    },
    disabled: {
      opacity: 0.6,
    },
    pressed: {
      opacity: 0.85,
    },
  })
