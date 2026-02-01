import { StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../state/theme'
import { Touchable } from './Touchable'
import { Button } from './Button'

type FormHeaderProps = {
  title: string
  onCancel?: () => void
}

export function FormHeader({ title, onCancel }: FormHeaderProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {onCancel ? (
        <Touchable onPress={onCancel}>
          <Text style={styles.cancel}>Cancelar</Text>
        </Touchable>
      ) : null}
    </View>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: theme.font.sizeSm,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.muted,
    },
    cancel: {
      fontSize: theme.font.sizeXs,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
      color: theme.colors.muted,
    },
  })
