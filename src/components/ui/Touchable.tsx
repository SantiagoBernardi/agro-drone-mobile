import { Pressable, StyleSheet } from 'react-native'
import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

type TouchableProps = {
  children: ReactNode
  onPress?: () => void
  onLongPress?: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  pressedStyle?: StyleProp<ViewStyle>
  hitSlop?: number | { top: number; right: number; bottom: number; left: number }
}

export function Touchable({
  children,
  onPress,
  onLongPress,
  disabled,
  style,
  pressedStyle,
  hitSlop,
}: TouchableProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={hitSlop}
      style={({ pressed }) => [
        style,
        pressed && !disabled ? styles.pressed : null,
        pressed && !disabled ? pressedStyle : null,
        disabled ? styles.disabled : null,
      ]}
    >
      {children}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  disabled: {
    opacity: 0.6,
  },
})
