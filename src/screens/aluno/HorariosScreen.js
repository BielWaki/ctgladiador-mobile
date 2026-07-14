import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import api from '../../services/api'
import { buscarFeriados, feriadosDoMes } from '../../services/feriados'

export default function HorariosScreen() {
    const [aulas, setAulas] = useState([])
    const [feriadosMes, setFeriadosMes] = useState([])
    const [loading, setLoading] = useState(true)

    const mesAtual = new Date().getMonth() + 1
    const anoAtual = new Date().getFullYear()
    const nomeMes = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

    useEffect(() => {
        carregar()
    }, [])

    async function carregar() {
    try {
        const [resTurmas, resPerfil, dataFeriados] = await Promise.all([
        api.get('/turmas/disponiveis'),
        api.get('/auth/perfil'),
        buscarFeriados(anoAtual)
        ])
        const minhasTurmas = resTurmas.data.filter(t =>
        t.alunos.some(a => a.alunoId === resPerfil.data.aluno?.id)
        )
        const todasAulas = minhasTurmas.flatMap(t =>
        (t.aulas || []).map(a => ({ ...a, turmaNome: t.nome, modalidade: t.modalidade }))
        )
        setAulas(todasAulas)
        setFeriadosMes(feriadosDoMes(mesAtual, anoAtual, dataFeriados))
    } catch (e) {}
    setLoading(false)
    }

    function corModalidade(mod) {
        if (mod === 'MUAY_THAI') return '#ef5350'
        if (mod === 'JIU_JITSU') return '#4caf50'
        return '#ff9800'
    }

    function emojiModalidade(mod) {
        if (mod === 'MUAY_THAI') return '🥊'
        if (mod === 'JIU_JITSU') return '🥋'
        return '💪'
    }

    const diasLabel = { SEGUNDA:'Seg', TERCA:'Ter', QUARTA:'Qua', QUINTA:'Qui', SEXTA:'Sex', SABADO:'Sáb', DOMINGO:'Dom' }
    const ordemDias = ['SEGUNDA','TERCA','QUARTA','QUINTA','SEXTA','SABADO','DOMINGO']

    const aulasOrdenadas = [...aulas].sort((a, b) => {
        const diaA = ordemDias.indexOf(a.diaSemana)
        const diaB = ordemDias.indexOf(b.diaSemana)
        if (diaA !== diaB) return diaA - diaB
        return a.horarioInicio.localeCompare(b.horarioInicio)
    })

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <ScrollView style={s.container}>
        <View style={s.header}>
            <Text style={s.logo}>⚔ CT GLADIADOR FIGHT</Text>
            <Text style={s.titulo}>Grade de <Text style={s.ac}>Horários</Text></Text>
        </View>

        <View style={s.content}>
            <Text style={s.sec}>Todas as aulas da semana</Text>
            {aulasOrdenadas.map((a, i) => (
            <View key={a.id || i} style={[s.card, { borderLeftColor: corModalidade(a.modalidade) }]}>
                <View style={s.cardRow}>
                <View>
                    <Text style={s.hora}>{a.horarioInicio} – {a.horarioFim}</Text>
                    <Text style={s.aula}>{a.turmaNome}</Text>
                    <Text style={s.dias}>{diasLabel[a.diaSemana] || 'Data especial'}</Text>
                </View>
                <View style={[s.corBadge, { backgroundColor: corModalidade(a.modalidade) + '22' }]}>
                    <Text style={s.corBadgeTxt}>{emojiModalidade(a.modalidade)}</Text>
                </View>
                </View>
            </View>
            ))}

            {aulasOrdenadas.length === 0 && (
            <Text style={{ color: '#8a9bb0', textAlign: 'center', marginTop: 20 }}>
                Nenhuma aula cadastrada ainda
            </Text>
            )}

            <Text style={s.sec}>Feriados de {nomeMes}</Text>
            {feriadosMes.length === 0 && (
            <View style={s.semFeriado}>
                <Text style={s.semFeriadoTxt}>✅ Nenhum feriado este mês</Text>
            </View>
            )}
            {feriadosMes.map((f, i) => {
            const data = new Date(f.date + 'T12:00:00')
            const dataFormatada = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', weekday: 'short' })
            return (
                <View key={i} style={s.feriadoCard}>
                <View style={s.feriadoEsq}>
                    <Text style={s.feriadoData}>{dataFormatada}</Text>
                    <Text style={s.feriadoNome}>{f.name}</Text>
                </View>
                <View style={[s.tipoBadge, f.type === 'national' ? s.tipoNacional : s.tipoEstadual]}>
                    <Text style={[s.tipoBadgeTxt, f.type === 'national' ? s.tipoNacionalTxt : s.tipoEstadualTxt]}>
                    {f.type === 'national' ? 'Nacional' : 'Estadual'}
                    </Text>
                </View>
                </View>
            )
            })}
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
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, marginTop: 8 },
    card: { backgroundColor: '#0d1b35', borderRadius: 12, borderLeftWidth: 4, padding: 14, marginBottom: 10 },
    cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    hora: { fontSize: 15, fontWeight: '600', color: '#fff' },
    aula: { fontSize: 12, color: '#8a9bb0', marginTop: 3 },
    dias: { fontSize: 11, color: '#8a9bb0', marginTop: 2 },
    corBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    corBadgeTxt: { fontSize: 18 },
    feriadoCard: { backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 0.5, borderColor: '#1e3a6a' },
    feriadoEsq: { flex: 1 },
    feriadoData: { fontSize: 12, color: '#ffb300', fontWeight: '600' },
    feriadoNome: { fontSize: 13, color: '#fff', marginTop: 3, fontWeight: '500' },
    tipoBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
    tipoNacional: { backgroundColor: '#0f2240' },
    tipoEstadual: { backgroundColor: '#1a2a0f' },
    tipoBadgeTxt: { fontSize: 10, fontWeight: '600' },
    tipoNacionalTxt: { color: '#42a5f5' },
    tipoEstadualTxt: { color: '#66bb6a' },
    semFeriado: { backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center' },
    semFeriadoTxt: { fontSize: 13, color: '#4caf50' }
})