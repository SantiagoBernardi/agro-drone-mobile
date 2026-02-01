import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import type { AuthStackParamList, AppStackParamList } from './types'
import { useAuth } from '../state/auth'
import { LoginScreen } from '../screens/LoginScreen'
import { CompanySetupScreen } from '../screens/CompanySetupScreen'
import { DashboardScreen } from '../screens/DashboardScreen'
import { JobsSearchScreen } from '../screens/JobsSearchScreen'
import { JobDetailScreen } from '../screens/JobDetailScreen'
import { NewJobScreen } from '../screens/NewJobScreen'
import { ClientsScreen } from '../screens/ClientsScreen'
import { NewClientScreen } from '../screens/NewClientScreen'
import { FieldsScreen } from '../screens/FieldsScreen'
import { NewFieldScreen } from '../screens/NewFieldScreen'
import { ServicesScreen } from '../screens/ServicesScreen'
import { NewServiceScreen } from '../screens/NewServiceScreen'
import { PilotsScreen } from '../screens/PilotsScreen'
import { NewPilotScreen } from '../screens/NewPilotScreen'
import { ProductsScreen } from '../screens/ProductsScreen'
import { NewProductScreen } from '../screens/NewProductScreen'
import { MenuOverlay } from '../components/ui'

const AuthStack = createNativeStackNavigator<AuthStackParamList>()
const AppStack = createNativeStackNavigator<AppStackParamList>()

export function AppNavigator() {
  const { session, companyId, loading } = useAuth()

  if (loading) {
    return null
  }

  return (
    <NavigationContainer>
      {session ? (
        companyId ? (
          <>
            <AppStack.Navigator screenOptions={{ headerShown: false }}>
              <AppStack.Screen name="Dashboard" component={DashboardScreen} />
              <AppStack.Screen name="JobsSearch" component={JobsSearchScreen} />
              <AppStack.Screen name="JobDetail" component={JobDetailScreen} />
              <AppStack.Screen name="NewJob" component={NewJobScreen} />
              <AppStack.Screen name="Clients" component={ClientsScreen} />
              <AppStack.Screen name="NewClient" component={NewClientScreen} />
              <AppStack.Screen name="Fields" component={FieldsScreen} />
              <AppStack.Screen name="NewField" component={NewFieldScreen} />
              <AppStack.Screen name="Services" component={ServicesScreen} />
              <AppStack.Screen name="NewService" component={NewServiceScreen} />
              <AppStack.Screen name="Pilots" component={PilotsScreen} />
              <AppStack.Screen name="NewPilot" component={NewPilotScreen} />
              <AppStack.Screen name="Products" component={ProductsScreen} />
              <AppStack.Screen name="NewProduct" component={NewProductScreen} />
            </AppStack.Navigator>
            <MenuOverlay />
          </>
        ) : (
          <AppStack.Navigator screenOptions={{ headerShown: false }}>
            <AppStack.Screen name="CompanySetup" component={CompanySetupScreen} />
          </AppStack.Navigator>
        )
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="CompanySetup" component={CompanySetupScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  )
}
