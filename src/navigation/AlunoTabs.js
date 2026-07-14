import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Text, View } from 'react-native'
import { useState, useEffect } from 'react'
import api from '../services/api'
import HomeAlunoScreen from '../screens/aluno/HomeAlunoScreen'
import HorariosScreen from '../screens/aluno/HorariosScreen'
import PagamentoScreen from '../screens/aluno/PagamentoScreen'
import PerfilAlunoScreen from '../screens/aluno/PerfilAlunoScreen'
import TurmasAlunoScreen from '../screens/aluno/TurmasAlunoScreen'
import NotificacoesScreen from '../screens/aluno/NotificacoesScreen'

const Tab = createBottomTabNavigator()

export default function AlunoTabs() {
    const [naoLidas, setNaoLidas] = useState(0)

    useEffect(() => {
        async function verificar() {
        try {
            const res = await api.get('/notificacoes/minhas')
            setNaoLidas(res.data.filter(n => !n.lida).length)
        } catch (e) {}
        }
    verificar()
    const interval = setInterval(verificar, 30000)
    return () => clearInterval(interval)
    }, [])

    return (
        <Tab.Navigator screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#060d1a', borderTopColor: '#1a2a4a' },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#8a9bb0'
        }}>
        <Tab.Screen name="Início" component={HomeAlunoScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🏠</Text> }} />
        <Tab.Screen name="Turmas" component={TurmasAlunoScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👊</Text> }} />
        <Tab.Screen name="Horários" component={HorariosScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📅</Text> }} />
        <Tab.Screen name="Pagamento" component={PagamentoScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>💳</Text> }} />
        <Tab.Screen name="Avisos" component={NotificacoesScreen} options={{
            tabBarIcon: ({ color }) => (
            <View>
                <Text style={{ fontSize: 20, color }}>🔔</Text>
                {naoLidas > 0 && (
                <View style={{
                    position: 'absolute', top: -4, right: -8,
                    backgroundColor: '#ef5350', borderRadius: 10,
                    minWidth: 18, height: 18,
                    alignItems: 'center', justifyContent: 'center',
                    paddingHorizontal: 4
                }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{naoLidas}</Text>
                </View>
                )}
            </View>
            )
        }} />
        <Tab.Screen name="Perfil" component={PerfilAlunoScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👤</Text> }} />
        </Tab.Navigator>
    )
}