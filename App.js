import { useEffect } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import LoginScreen from './src/screens/LoginScreen'
import CadastroScreen from './src/screens/CadastroScreen'
import AlunoTabs from './src/navigation/AlunoTabs'
import ProfessorTabs from './src/navigation/ProfessorTabs'
import { registrarNotificacoes } from './src/services/notificacoes'
import { navigationRef } from './src/services/navigationRef'


const Stack = createNativeStackNavigator()

export default function App() {
  useEffect(() => {
    registrarNotificacoes()
  }, [])

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Cadastro" component={CadastroScreen} />
        <Stack.Screen name="AlunoTabs" component={AlunoTabs} />
        <Stack.Screen name="ProfessorTabs" component={ProfessorTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}