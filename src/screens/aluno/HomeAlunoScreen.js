import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { useCallback } from 'react'
import { notificarPagamentoPendente, notificarAvisosNovos } from '../../services/notificacoes'
import { notificarReagendamento } from '../../services/notificacoes'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../../services/api'


export default function HomeAlunoScreen() {
    const [usuario, setUsuario] = useState(null)
    const [pagamentos, setPagamentos] = useState([])
    const [minhasAulas, setMinhasAulas] = useState([])
    const [perfil, setPerfil] = useState(null)
    const [loading, setLoading] = useState(true)

    useFocusEffect(
    useCallback(() => {
        async function carregar() {
        const u = await AsyncStorage.getItem('usuario')
        setUsuario(JSON.parse(u))
        try {
            const [resPag, resTurmas, resPerfil] = await Promise.all([
            api.get('/pagamentos/meus'),
            api.get('/turmas/disponiveis'),
            api.get('/auth/perfil')
            ])
            setPagamentos(resPag.data)
            const pendente = resPag.data.find(p => p.status === 'PENDENTE')
            if (pendente) {
            const hoje = new Date()
            const vencimento = new Date(pendente.ano, pendente.mes - 1, 5) // dia 5 de cada mês
            const diasRestantes = Math.ceil((vencimento - hoje) / (1000 * 60 * 60 * 24))

            if (diasRestantes <= 3 && diasRestantes >= 0) {
                await notificarPagamentoPendente(pendente.valor, `vence em ${diasRestantes === 0 ? 'hoje' : `${diasRestantes} dia(s)`}`)
            } else if (diasRestantes < 0) {
                await notificarPagamentoPendente(pendente.valor, `venceu há ${Math.abs(diasRestantes)} dia(s)`)
            }
            }
            setPerfil(resPerfil.data)
            const minhasTurmas = resTurmas.data.filter(t =>
            t.alunos.some(a => a.alunoId === resPerfil.data.aluno?.id)
            )
            const aulas = minhasTurmas.flatMap(t =>
            (t.aulas || []).map(a => ({ ...a, turmaNome: t.nome, modalidade: t.modalidade }))
            )
            setMinhasAulas(aulas)
            if (naoLidas.length > 0) {
                await notificarAvisosNovos(naoLidas.length)
            }
        } catch (e) {}
        setLoading(false)
        }
        carregar()
    }, [])
    )
    

    const ultimoPagamento = pagamentos[0]

    function corModalidade(mod) {
        if (mod === 'MUAY_THAI') return '#ef5350'
        if (mod === 'JIU_JITSU') return '#4caf50'
        return '#ff9800'
    }

    const diasLabel = { SEGUNDA:'Segunda', TERCA:'Terça', QUARTA:'Quarta', QUINTA:'Quinta', SEXTA:'Sexta', SABADO:'Sábado', DOMINGO:'Domingo' }

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <ScrollView style={s.container}>
        <View style={s.header}>
            <Text style={s.logo}>⚔ CT GLADIADOR FIGHT</Text>
            <Text style={s.sub}>Jiu-Jitsu · Muay Thai · Cross Combat</Text>
            <Text style={s.greeting}>Olá, <Text style={s.nome}>{usuario?.nome} 👊</Text></Text>
        </View>

        <View style={s.content}>
            <Text style={s.sec}>Minha situação</Text>
            <View style={s.card}>
            <View style={s.row}>
                <View>
                <Text style={s.cardLabel}>Mensalidade</Text>
                <Text style={s.cardVal}>
                    {ultimoPagamento?.mes ? `${ultimoPagamento.mes}/${ultimoPagamento.ano}` : 'Sem registro'}
                </Text>
                </View>
                <View style={[s.badge, ultimoPagamento?.status === 'PAGO' ? s.badgeGreen : s.badgeRed]}>
                <Text style={[s.badgeTxt, ultimoPagamento?.status === 'PAGO' ? s.badgeGreenTxt : s.badgeRedTxt]}>
                    {ultimoPagamento?.status === 'PAGO' ? '✓ Pago' : ultimoPagamento ? 'Pendente' : '—'}
                </Text>
                </View>
            </View>
            </View>

            <Text style={s.sec}>Minhas próximas aulas</Text>
            {minhasAulas.length === 0 && (
            <View style={s.card}>
                <Text style={{ color: '#8a9bb0', textAlign: 'center' }}>
                Você ainda não está em nenhuma turma. Vá em "Turmas" para se inscrever!
                </Text>
            </View>
            )}
            {minhasAulas.map((a, i) => (
            <View key={a.id || i} style={[s.classCard, { borderLeftColor: corModalidade(a.modalidade) }]}>
                <View>
                <Text style={s.classTime}>{a.horarioInicio}</Text>
                <Text style={s.className}>{a.turmaNome}</Text>
                <Text style={s.classSpot}>{diasLabel[a.diaSemana] || 'Data especial'}</Text>
                </View>
            </View>
            ))}

            <Text style={s.sec}>Minha graduação</Text>
            <View style={s.card} >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Text style={{ fontSize: 32 }}>🥋</Text>
                <View>
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#fff' }}>
                    {perfil?.aluno?.faixa || 'Faixa não definida'}
                </Text>
                <Text style={{ fontSize: 12, color: '#8a9bb0', marginTop: 3 }}>
                    {perfil?.aluno?.modalidade?.replace('_', ' ') || 'Modalidade não definida'}
                </Text>
                </View>
            </View>
            </View>
        </View>
        </ScrollView>
    )
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#060d1a' },
    header: { backgroundColor: '#060d1a', padding: 20, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#1a2a4a' },
    logo: { fontSize: 13, fontWeight: '600', color: '#2196F3', letterSpacing: 1 },
    sub: { fontSize: 10, color: '#8a9bb0', marginTop: 2 },
    greeting: { fontSize: 18, fontWeight: '600', color: '#fff', marginTop: 8 },
    nome: { color: '#2196F3' },
    content: { padding: 16 },
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginTop: 16, marginBottom: 10 },
    card: { backgroundColor: '#112244', borderRadius: 14, borderWidth: 0.5, borderColor: '#1e3a6a', padding: 16, marginBottom: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardLabel: { fontSize: 11, color: '#8a9bb0' },
    cardVal: { fontSize: 16, fontWeight: '600', color: '#fff', marginTop: 3 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    badgeGreen: { backgroundColor: '#0f3a1f' },
    badgeRed: { backgroundColor: '#3a0f0f' },
    badgeTxt: { fontSize: 11, fontWeight: '600' },
    badgeGreenTxt: { color: '#4caf50' },
    badgeRedTxt: { color: '#ef5350' },
    classCard: { backgroundColor: '#0d1b35', borderRadius: 12, borderLeftWidth: 4, padding: 14, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    classTime: { fontSize: 15, fontWeight: '600', color: '#fff' },
    className: { fontSize: 12, color: '#8a9bb0', marginTop: 3 },
    classSpot: { fontSize: 11, color: '#8a9bb0', marginTop: 2 }
})