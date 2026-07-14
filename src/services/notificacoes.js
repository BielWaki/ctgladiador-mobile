import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
    })

    export async function registrarNotificacoes() {
    if (!Device.isDevice) {
        console.log('Notificações só funcionam em dispositivo físico')
        return null
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync()
    let finalStatus = existingStatus

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync()
        finalStatus = status
    }

    if (finalStatus !== 'granted') {
        console.log('Permissão de notificação negada')
        return null
    }

    if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        })
    }

    const token = (await Notifications.getExpoPushTokenAsync()).data
    await AsyncStorage.setItem('pushToken', token)
    return token
    }

    export async function agendarLembreteAula(nomeAula, horario, data) {
    const [horas, minutos] = horario.split(':').map(Number)
    
    const dataAula = new Date(data)
    dataAula.setHours(horas, minutos, 0, 0)
    
    const dataLembrete = new Date(dataAula.getTime() - 60 * 60 * 1000)

    if (dataLembrete <= new Date()) {
        console.log('Horário já passou, não agendando')
        return
    }

    await Notifications.scheduleNotificationAsync({
        content: {
        title: '⚔ CT Gladiador Fight',
        body: `Sua aula de ${nomeAula} começa em 1 hora!`,
        sound: true,
        },
        trigger: {
        date: dataLembrete,
        },
    })
    }

    export async function notificarReagendamento(nomeAula, novaData, novoHorario, mensagem) {
    await Notifications.scheduleNotificationAsync({
        content: {
        title: '📅 Aula reagendada!',
        body: mensagem || `${nomeAula} foi reagendada para ${novaData} às ${novoHorario}`,
        sound: true,
        },
        trigger: null,
    })
    }

    export async function notificarPagamentoPendente(valor, vencimento) {
    await Notifications.scheduleNotificationAsync({
        content: {
        title: '💳 Mensalidade pendente',
        body: `Sua mensalidade de R$${valor} vence em ${vencimento}. Pague via Pix pelo app!`,
        sound: true,
        },
        trigger: null,
    })
    }
    
    export async function notificarAvisosNovos(quantidade) {
    await Notifications.scheduleNotificationAsync({
        content: {
        title: '🔔 Avisos novos!',
        body: `Você tem ${quantidade} aviso(s) não lido(s) do professor. Toque em Avisos para ver.`,
        sound: true,
        },
        trigger: null,
    })
    }
