import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { useFonts } from 'expo-font'
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope'
import {
  Sora_400Regular,
  Sora_600SemiBold,
  Sora_700Bold,
} from '@expo-google-fonts/sora'
import { AuthProvider } from './src/state/auth'
import { ApiStateProvider } from './src/state/apiState'
import { ThemeProvider } from './src/state/theme'
import { AppNavigator } from './src/navigation/AppNavigator'
import { MenuProvider } from './src/state/menu'

export default function App() {
  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Sora_400Regular,
    Sora_600SemiBold,
    Sora_700Bold,
  })

  if (!fontsLoaded) {
    return null
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <ApiStateProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <StatusBar style="auto" />
            <MenuProvider>
              <AppNavigator />
            </MenuProvider>
          </GestureHandlerRootView>
        </ApiStateProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
