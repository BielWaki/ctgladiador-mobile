import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Text } from 'react-native'
import DashboardScreen from '../screens/professor/DashboardScreen'
import AlunosScreen from '../screens/professor/AlunosScreen'
import FinanceiroScreen from '../screens/professor/FinanceiroScreen'
import TurmasScreen from '../screens/professor/TurmasScreen'
import PerfilScreen from '../screens/professor/PerfilScreen'
import NotificacoesProfScreen from '../screens/professor/NotificacoesProfScreen'


const Tab = createBottomTabNavigator()

export default function ProfessorTabs() {
    return (
        <Tab.Navigator screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#060d1a', borderTopColor: '#1a2a4a' },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#8a9bb0'
        }}>
        <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📊</Text> }} />
        <Tab.Screen name="Alunos" component={AlunosScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👥</Text> }} />
        <Tab.Screen name="Turmas" component={TurmasScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📅</Text> }} />
        <Tab.Screen name="Financeiro" component={FinanceiroScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>💰</Text> }} />
        <Tab.Screen name="Perfil" component={PerfilScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👤</Text> }} />
        <Tab.Screen name="Avisos" component={NotificacoesProfScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🔔</Text> }} />
        </Tab.Navigator>
    )
}