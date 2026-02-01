import { StyleSheet, Text, View } from 'react-native'
import { useTheme } from '../../state/theme'
import { Button } from './Button'
import { Card } from './Card'
import { Touchable } from './Touchable'

type ListItemProps = {
  title: string
  subtitle?: string
  onEdit?: () => void
  onDelete?: () => void
}

export function ListItem({ title, subtitle, onEdit, onDelete }: ListItemProps) {
  const { theme } = useTheme()
  const styles = makeStyles(theme)

  return (
    <Card style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {(onEdit || onDelete) ? (
        <View style={styles.actions}>
          {onEdit ? (
            <Button variant="ghost" onPress={onEdit}>
              Editar
            </Button>
          ) : null}
          {onDelete ? (
            <Touchable onPress={onDelete} style={styles.delete}>
              <Text style={styles.deleteText}>Borrar</Text>
            </Touchable>
          ) : null}
        </View>
      ) : null}
    </Card>
  )
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
      padding: 16,
    },
    content: {
      gap: 4,
      flex: 1,
      paddingRight: theme.spacing.sm,
    },
    title: {
      fontSize: theme.font.sizeMd,
      color: theme.colors.text,
      fontFamily: theme.font.familyDisplay,
      fontWeight: theme.font.weightSemibold,
    },
    subtitle: {
      fontSize: theme.font.sizeXs,
      color: theme.colors.muted,
      fontFamily: theme.font.familyBase,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      flexShrink: 0,
    },
    delete: {
      paddingVertical: 6,
      paddingHorizontal: 8,
    },
    deleteText: {
      color: theme.colors.muted,
      fontSize: theme.font.sizeXs,
      fontFamily: theme.font.familyBase,
      fontWeight: theme.font.weightSemibold,
    },
  })
