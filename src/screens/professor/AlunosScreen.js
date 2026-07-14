import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, Modal, TextInput, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform } from 'react-native'
import api from '../../services/api'

export default function AlunosScreen() {
    const [alunos, setAlunos] = useState([])
    const [loading, setLoading] = useState(true)
    const [busca, setBusca] = useState('')
    const [modalPag, setModalPag] = useState(false)
    const [alunoSel, setAlunoSel] = useState(null)
    const [valor, setValor] = useState('')
    const [metodo, setMetodo] = useState('PIX')
    const [salvando, setSalvando] = useState(false)

    const mes = new Date().getMonth() + 1
    const ano = new Date().getFullYear()

    useEffect(() => { carregar() }, [])

    async function carregar() {
        try {
        const res = await api.get('/auth/alunos')
        setAlunos(res.data)
        } catch (e) {}
        setLoading(false)
    }

    function iniciais(nome) {
        if (!nome) return '?'
        return nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    }

    function statusPagamento(aluno) {
        const ult = aluno.pagamentos?.[0]
        if (!ult) return { status: 'SEM REGISTRO', bg: '#1a2a4a', txt: '#8a9bb0' }
        if (ult.status === 'PAGO' && ult.mes === mes && ult.ano === ano) return { status: 'PAGO', bg: '#0f3a1f', txt: '#4caf50' }
        if (ult.status === 'PENDENTE') return { status: 'PENDENTE', bg: '#3a2a0f', txt: '#ffb300' }
        return { status: 'ATRASADO', bg: '#3a0f0f', txt: '#ef5350' }
    }

    function abrirPagamento(aluno) {
        const ult = aluno.pagamentos?.[0]
        setAlunoSel({ ...aluno, pagamentoId: ult?.id, pagamentoStatus: ult?.status })
        setValor(ult?.valor?.toString() || '')
        setMetodo('PIX')
        setModalPag(true)
    }

    async function confirmarPagamento() {
        if (!valor) { Alert.alert('Erro', 'Digite o valor'); return }
        setSalvando(true)
        try {
        if (alunoSel.pagamentoId && alunoSel.pagamentoStatus === 'PENDENTE') {
            await api.put(`/pagamentos/${alunoSel.pagamentoId}/pagar`, { metodo })
        } else {
            const res = await api.post('/pagamentos', {
            alunoId: alunoSel.id,
            valor: parseFloat(valor),
            mes, ano
            })
            await api.put(`/pagamentos/${res.data.id}/pagar`, { metodo })
        }
        setModalPag(false)
        await carregar()
        Alert.alert('✅ Pago!', `Pagamento de ${alunoSel.usuario?.nome} registrado!`)
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível registrar')
        } finally {
        setSalvando(false)
        }
    }

    const alunosFiltrados = alunos.filter(a =>
        a.usuario?.nome?.toLowerCase().includes(busca.toLowerCase())
    )

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <View style={{ flex: 1 }}>
        <ScrollView style={s.container}>
            <View style={s.header}>
            <Text style={s.logo}>⚔ ALUNOS</Text>
            <Text style={s.titulo}>Lista de <Text style={s.ac}>Alunos</Text></Text>
            <View style={s.buscaBox}>
                <Text style={{ fontSize: 16 }}>🔍</Text>
                <TextInput
                style={{ flex: 1, fontSize: 13, color: '#fff' }}
                placeholder="Buscar aluno..."
                placeholderTextColor="#8a9bb0"
                value={busca}
                onChangeText={setBusca}
                />
            </View>
            </View>
            <View style={s.content}>
            <Text style={s.sec}>{alunosFiltrados.length} alunos cadastrados</Text>
            {alunosFiltrados.map(a => {
                const st = statusPagamento(a)
                const turmasAluno = a.turmas?.map(t => t.turma?.nome).join(', ') || 'Sem turma'
                return (
                <TouchableOpacity key={a.id} style={s.row} onPress={() => abrirPagamento(a)}>
                    <View style={s.avatar}>
                    <Text style={s.avatarTxt}>{iniciais(a.usuario?.nome)}</Text>
                    </View>
                    <View style={s.info}>
                    <Text style={s.nome}>{a.usuario?.nome}</Text>
                    <Text style={s.mod}>{a.plano === 'PERSONAL_FIGHT' ? 'Personal Fight' : 'Coletivo'} · {turmasAluno}</Text>
                    <Text style={{ fontSize: 10, color: '#4a6a8a', marginTop: 2 }}>
                        {a.usuario?.telefone?.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')}
                    </Text>
                    </View>
                    <View style={[s.badge, { backgroundColor: st.bg }]}>
                    <Text style={[s.badgeTxt, { color: st.txt }]}>{st.status}</Text>
                    </View>
                </TouchableOpacity>
                )
            })}
            </View>
        </ScrollView>

        <Modal visible={modalPag} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Registrar Pagamento</Text>
                    <Text style={s.modalSub}>{alunoSel?.usuario?.nome}</Text>

                    <View style={s.statusAtual}>
                    <Text style={{ fontSize: 13, color: '#8a9bb0' }}>Situação:</Text>
                    <View style={[s.badge, { backgroundColor: statusPagamento(alunoSel || {}).bg }]}>
                        <Text style={[s.badgeTxt, { color: statusPagamento(alunoSel || {}).txt }]}>
                        {statusPagamento(alunoSel || {}).status}
                        </Text>
                    </View>
                    </View>

                    <Text style={s.label}>Valor (R$)</Text>
                    <TextInput style={s.input} placeholder="Ex: 120" placeholderTextColor="#8a9bb0" keyboardType="numeric" value={valor} onChangeText={setValor} />

                    <Text style={s.label}>Método</Text>
                    <View style={s.metodos}>
                    {['PIX', 'DINHEIRO'].map(m => (
                        <TouchableOpacity key={m} style={[s.metodoBtn, metodo === m && s.metodoBtnAtivo]} onPress={() => setMetodo(m)}>
                        <Text style={[s.metodoBtnTxt, metodo === m && { color: '#fff' }]}>
                            {m === 'PIX' ? '⚡ Pix' : '💵 Dinheiro'}
                        </Text>
                        </TouchableOpacity>
                    ))}
                    </View>

                    <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalPag(false)}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={confirmarPagamento} disabled={salvando}>
                        {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>✓ Confirmar</Text>}
                    </TouchableOpacity>
                    </View>
                </View>
                </View>
            </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>
        </View>
    )
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#060d1a' },
    header: { padding: 20, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#1a2a4a' },
    logo: { fontSize: 13, fontWeight: '600', color: '#2196F3' },
    titulo: { fontSize: 18, fontWeight: '600', color: '#fff', marginTop: 6 },
    ac: { color: '#2196F3' },
    buscaBox: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 12, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 0.5, borderColor: '#1e3a6a' },
    content: { padding: 16 },
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#1a2a4a' },
    avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1a3a6a', alignItems: 'center', justifyContent: 'center' },
    avatarTxt: { fontSize: 13, fontWeight: '600', color: '#2196F3' },
    info: { flex: 1 },
    nome: { fontSize: 14, fontWeight: '500', color: '#fff' },
    mod: { fontSize: 11, color: '#8a9bb0', marginTop: 2 },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
    badgeTxt: { fontSize: 10, fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#112244', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderTopWidth: 1, borderColor: '#1e3a6a' },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
    modalSub: { fontSize: 14, color: '#2196F3', marginBottom: 16, fontWeight: '600' },
    statusAtual: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16, backgroundColor: '#0d1b35', padding: 12, borderRadius: 10 },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 6 },
    input: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 14 },
    metodos: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    metodoBtn: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#2a4a8a' },
    metodoBtnAtivo: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    metodoBtnTxt: { fontSize: 13, fontWeight: '600', color: '#8a9bb0' },
    modalBtns: { flexDirection: 'row', gap: 10 },
    btnCancelar: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2a4a8a' },
    btnCancelarTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    btnConfirmar: { flex: 1, backgroundColor: '#4caf50', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnConfirmarTxt: { fontSize: 14, fontWeight: '700', color: '#fff' }
})