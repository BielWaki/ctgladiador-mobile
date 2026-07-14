import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { useCallback } from 'react'
import api from '../../services/api'

export default function NotificacoesScreen() {
    const [notificacoes, setNotificacoes] = useState([])
    const [loading, setLoading] = useState(true)

    useFocusEffect(
        useCallback(() => {
        carregar()
        }, [])
    )

    async function carregar() {
        try {
        const res = await api.get('/notificacoes/minhas')
        setNotificacoes(res.data)
        } catch (e) {}
        setLoading(false)
    }

    async function marcarLida(id) {
        try {
        await api.put(`/notificacoes/${id}/ler`)
        setNotificacoes(prev => prev.map(n => n.id === id ? { ...n, lida: true } : n))
        } catch (e) {}
    }

    function formatarData(data) {
        return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    }

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    const naoLidas = notificacoes.filter(n => !n.lida).length

    return (
        <ScrollView style={s.container}>
        <View style={s.header}>
            <Text style={s.logo}>⚔ CT GLADIADOR FIGHT</Text>
            <Text style={s.titulo}>
            Notificações <Text style={s.ac}>{naoLidas > 0 ? `(${naoLidas} novas)` : ''}</Text>
            </Text>
        </View>
        <View style={s.content}>
            {notificacoes.length === 0 && (
            <Text style={{ color: '#8a9bb0', textAlign: 'center', marginTop: 40 }}>Nenhuma notificação ainda</Text>
            )}
            {notificacoes.map(n => (
            <TouchableOpacity
                key={n.id}
                style={[s.card, !n.lida && s.cardNaoLida]}
                onPress={() => !n.lida && marcarLida(n.id)}>
                <View style={s.cardHeader}>
                <Text style={s.cardTitulo}>{n.titulo}</Text>
                {!n.lida && <View style={s.badge}><Text style={s.badgeTxt}>Nova</Text></View>}
                </View>
                <Text style={s.cardMsg}>{n.mensagem}</Text>
                <View style={s.cardFooter}>
                <Text style={s.cardProf}>Prof. {n.professor?.usuario?.nome}</Text>
                {n.turma && <Text style={s.cardTurma}>{n.turma.nome}</Text>}
                <Text style={s.cardData}>{formatarData(n.criadaEm)}</Text>
                </View>
            </TouchableOpacity>
            ))}
        </View>
        </ScrollView>
    )
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#060d1a' },
    header: { padding: 20, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#1a2a4a' },
    logo: { fontSize: 13, fontWeight: '600', color: '#2196F3' },
    titulo: { fontSize: 18, fontWeight: '600', color: '#fff', marginTop: 6 },
    ac: { color: '#2196F3' },
    content: { padding: 16 },
    card: { backgroundColor: '#0d1b35', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: '#1e3a6a' },
    cardNaoLida: { borderColor: '#2196F3', backgroundColor: '#0d1b35' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitulo: { fontSize: 14, fontWeight: '700', color: '#fff', flex: 1 },
    badge: { backgroundColor: '#0f2240', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
    badgeTxt: { fontSize: 10, fontWeight: '600', color: '#42a5f5' },
    cardMsg: { fontSize: 13, color: '#8a9bb0', lineHeight: 20, marginBottom: 10 },
    cardFooter: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    cardProf: { fontSize: 11, color: '#4a6a8a' },
    cardTurma: { fontSize: 11, color: '#ffb300' },
    cardData: { fontSize: 11, color: '#4a6a8a', marginLeft: 'auto' }
})