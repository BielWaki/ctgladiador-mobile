import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native'
import api from '../../services/api'

export default function TurmasAlunoScreen() {
    const [turmas, setTurmas] = useState([])
    const [minhasTurmas, setMinhasTurmas] = useState([])
    const [loading, setLoading] = useState(true)
    const [alunoId, setAlunoId] = useState(null)

    useEffect(() => { carregar() }, [])

    async function carregar() {
        try {
        const [resTurmas, resPerfil] = await Promise.all([
            api.get('/turmas/disponiveis'),
            api.get('/auth/perfil')
        ])
        setTurmas(resTurmas.data)
        setAlunoId(resPerfil.data.aluno?.id)
        const inscritas = resTurmas.data
            .filter(t => t.alunos.some(a => a.alunoId === resPerfil.data.aluno?.id))
            .map(t => t.id)
        setMinhasTurmas(inscritas)
        } catch (e) {}
        setLoading(false)
    }

    async function entrarTurma(turmaId) {
        try {
        await api.post(`/turmas/${turmaId}/entrar`)
        await carregar()
        Alert.alert('✅ Sucesso!', 'Você entrou na turma!')
        } catch (e) {
        Alert.alert('Erro', e.response?.data?.erro || 'Não foi possível entrar na turma')
        }
    }

    async function sairTurma(turmaId) {
        Alert.alert('Sair da turma', 'Tem certeza que deseja sair desta turma?', [
        { text: 'Cancelar', style: 'cancel' },
        {
            text: 'Sair', style: 'destructive',
            onPress: async () => {
            try {
                await api.delete(`/turmas/${turmaId}/sair`)
                await carregar()
                Alert.alert('Saiu!', 'Você saiu da turma.')
            } catch (e) {
                Alert.alert('Erro', 'Não foi possível sair da turma')
            }
            }
        }
        ])
    }

    function corModalidade(mod) {
        if (mod === 'MUAY_THAI') return '#ef5350'
        if (mod === 'JIU_JITSU') return '#4caf50'
        return '#ff9800'
    }

    function nomeModalidade(mod) {
        if (mod === 'MUAY_THAI') return 'Muay Thai'
        if (mod === 'JIU_JITSU') return 'Jiu-Jitsu'
        return 'Cross Combat'
    }

    const diasLabel = { SEGUNDA:'Seg', TERCA:'Ter', QUARTA:'Qua', QUINTA:'Qui', SEXTA:'Sex', SABADO:'Sáb', DOMINGO:'Dom' }

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    const turmasInscritas = turmas.filter(t => minhasTurmas.includes(t.id))
    const turmasDisponiveis = turmas.filter(t => !minhasTurmas.includes(t.id))

    return (
        <ScrollView style={s.container}>
        <View style={s.header}>
            <Text style={s.logo}>⚔ CT GLADIADOR FIGHT</Text>
            <Text style={s.titulo}>Minhas <Text style={s.ac}>Turmas</Text></Text>
        </View>
        <View style={s.content}>

            {turmasInscritas.length > 0 && (
            <>
                <Text style={s.sec}>Turmas que participo</Text>
                {turmasInscritas.map(t => (
                <View key={t.id} style={[s.card, { borderLeftColor: corModalidade(t.modalidade) }]}>
                    <View style={s.cardHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={s.cardNome}>{t.nome}</Text>
                        <Text style={s.cardMod}>{nomeModalidade(t.modalidade)} · Prof. {t.professor?.usuario?.nome}</Text>
                    </View>
                    <View style={[s.badge, { backgroundColor: corModalidade(t.modalidade) + '22' }]}>
                        <Text style={[s.badgeTxt, { color: corModalidade(t.modalidade) }]}>
                        {t.alunos.length}/{t.maxAlunos}
                        </Text>
                    </View>
                    </View>

                    {t.aulas?.length > 0 && (
                    <View style={s.aulasBox}>
                        {t.aulas.map(a => (
                        <Text key={a.id} style={s.aulaItem}>
                            {diasLabel[a.diaSemana] || 'Especial'} · {a.horarioInicio} – {a.horarioFim}
                        </Text>
                        ))}
                    </View>
                    )}

                    <TouchableOpacity style={s.btnSair} onPress={() => sairTurma(t.id)}>
                    <Text style={s.btnSairTxt}>Sair da turma</Text>
                    </TouchableOpacity>
                </View>
                ))}
            </>
            )}

            <Text style={s.sec}>Turmas disponíveis</Text>
            {turmasDisponiveis.length === 0 && (
            <Text style={{ color: '#8a9bb0', textAlign: 'center', marginTop: 20 }}>
                Você já está em todas as turmas disponíveis!
            </Text>
            )}
            {turmasDisponiveis.map(t => (
            <View key={t.id} style={[s.card, { borderLeftColor: corModalidade(t.modalidade) }]}>
                <View style={s.cardHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={s.cardNome}>{t.nome}</Text>
                    <Text style={s.cardMod}>{nomeModalidade(t.modalidade)} · Prof. {t.professor?.usuario?.nome}</Text>
                </View>
                <View style={[s.badge, { backgroundColor: t.alunos.length >= t.maxAlunos ? '#3a0f0f' : corModalidade(t.modalidade) + '22' }]}>
                    <Text style={[s.badgeTxt, { color: t.alunos.length >= t.maxAlunos ? '#ef5350' : corModalidade(t.modalidade) }]}>
                    {t.alunos.length}/{t.maxAlunos}
                    </Text>
                </View>
                </View>

                {t.aulas?.length > 0 && (
                <View style={s.aulasBox}>
                    {t.aulas.map(a => (
                    <Text key={a.id} style={s.aulaItem}>
                        {diasLabel[a.diaSemana] || 'Especial'} · {a.horarioInicio} – {a.horarioFim}
                    </Text>
                    ))}
                </View>
                )}

                <TouchableOpacity
                style={[s.btnEntrar, t.alunos.length >= t.maxAlunos && s.btnLotado]}
                onPress={() => t.alunos.length < t.maxAlunos && entrarTurma(t.id)}
                disabled={t.alunos.length >= t.maxAlunos}>
                <Text style={s.btnEntrarTxt}>
                    {t.alunos.length >= t.maxAlunos ? '🔒 Turma lotada' : '+ Entrar na turma'}
                </Text>
                </TouchableOpacity>
            </View>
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
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, marginTop: 8 },
    card: { backgroundColor: '#0d1b35', borderRadius: 12, borderLeftWidth: 4, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: '#1e3a6a' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
    cardNome: { fontSize: 15, fontWeight: '600', color: '#fff' },
    cardMod: { fontSize: 12, color: '#8a9bb0', marginTop: 3 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    badgeTxt: { fontSize: 11, fontWeight: '600' },
    aulasBox: { backgroundColor: '#060d1a', borderRadius: 8, padding: 10, marginBottom: 10 },
    aulaItem: { fontSize: 12, color: '#8a9bb0', marginBottom: 4 },
    btnEntrar: { backgroundColor: '#2196F3', borderRadius: 10, padding: 12, alignItems: 'center' },
    btnLotado: { backgroundColor: '#1a2a4a' },
    btnEntrarTxt: { fontSize: 13, fontWeight: '700', color: '#fff' },
    btnSair: { backgroundColor: '#3a0f0f', borderRadius: 10, padding: 12, alignItems: 'center' },
    btnSairTxt: { fontSize: 13, fontWeight: '600', color: '#ef5350' }
})