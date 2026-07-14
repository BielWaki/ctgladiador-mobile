import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Modal, TextInput, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform, Alert } from 'react-native'
import api from '../../services/api'

export default function NotificacoesProfScreen() {
    const [notificacoes, setNotificacoes] = useState([])
    const [turmas, setTurmas] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalNova, setModalNova] = useState(false)
    const [titulo, setTitulo] = useState('')
    const [mensagem, setMensagem] = useState('')
    const [turmaId, setTurmaId] = useState(null)
    const [salvando, setSalvando] = useState(false)

    useEffect(() => { carregar() }, [])

    async function carregar() {
        try {
        const [resNotif, resTurmas] = await Promise.all([
            api.get('/notificacoes/professor'),
            api.get('/turmas')
        ])
        setNotificacoes(resNotif.data)
        setTurmas(resTurmas.data)
        } catch (e) {}
        setLoading(false)
    }

    async function enviarNotificacao() {
        if (!titulo || !mensagem) { Alert.alert('Erro', 'Preencha título e mensagem'); return }
        setSalvando(true)
        try {
        await api.post('/notificacoes', { titulo, mensagem, turmaId })
        setModalNova(false)
        setTitulo('')
        setMensagem('')
        setTurmaId(null)
        await carregar()
        Alert.alert('✅ Enviado!', 'Notificação enviada para os alunos!')
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível enviar')
        } finally {
        setSalvando(false)
        }
    }

    function formatarData(data) {
        return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    }

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <View style={{ flex: 1 }}>
        <ScrollView style={s.container}>
            <View style={s.header}>
            <View style={s.headerRow}>
                <View>
                <Text style={s.logo}>⚔ NOTIFICAÇÕES</Text>
                <Text style={s.titulo}>Avisos <Text style={s.ac}>Enviados</Text></Text>
                </View>
                <TouchableOpacity style={s.btnNovo} onPress={() => setModalNova(true)}>
                <Text style={s.btnNovoTxt}>+ Novo</Text>
                </TouchableOpacity>
            </View>
            </View>
            <View style={s.content}>
            {notificacoes.length === 0 && (
                <Text style={{ color: '#8a9bb0', textAlign: 'center', marginTop: 40 }}>Nenhuma notificação enviada ainda</Text>
            )}
            {notificacoes.map(n => (
                <View key={n.id} style={s.card}>
                <Text style={s.cardTitulo}>{n.titulo}</Text>
                <Text style={s.cardMsg}>{n.mensagem}</Text>
                <View style={s.cardFooter}>
                    <Text style={s.cardDestino}>
                    {n.turma ? `📌 ${n.turma.nome}` : '📢 Todos os alunos'}
                    </Text>
                    <Text style={s.cardData}>{formatarData(n.criadaEm)}</Text>
                </View>
                </View>
            ))}
            </View>
        </ScrollView>

        <Modal visible={modalNova} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                <Text style={s.modalTitulo}>Nova Notificação</Text>

                <Text style={s.label}>Título</Text>
                <TextInput style={s.input} placeholder="Ex: Aula cancelada" placeholderTextColor="#8a9bb0" value={titulo} onChangeText={setTitulo} />

                <Text style={s.label}>Mensagem</Text>
                <TextInput style={[s.input, { height: 80, textAlignVertical: 'top' }]} placeholder="Escreva sua mensagem..." placeholderTextColor="#8a9bb0" value={mensagem} onChangeText={setMensagem} multiline />

                <Text style={s.label}>Destinatário</Text>
                    <TouchableOpacity
                    style={[s.destBtn, turmaId === null && s.destBtnAtivo]}
                    onPress={() => setTurmaId(null)}>
                    <Text style={[s.destBtnTxt, turmaId === null && { color: '#fff' }]}>📢 Todos os alunos</Text>
                    </TouchableOpacity>
                    {turmas.map(t => (
                    <TouchableOpacity
                        key={t.id}
                        style={[s.destBtn, turmaId === t.id && s.destBtnAtivo]}
                        onPress={() => setTurmaId(t.id)}>
                        <Text style={[s.destBtnTxt, turmaId === t.id && { color: '#fff' }]}>📌 {t.nome}</Text>
                    </TouchableOpacity>
                ))}

                <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalNova(false)}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={enviarNotificacao} disabled={salvando}>
                        {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Enviar</Text>}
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
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    logo: { fontSize: 13, fontWeight: '600', color: '#2196F3' },
    titulo: { fontSize: 18, fontWeight: '600', color: '#fff', marginTop: 6 },
    ac: { color: '#2196F3' },
    btnNovo: { backgroundColor: '#2196F3', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
    btnNovoTxt: { fontSize: 13, fontWeight: '700', color: '#fff' },
    content: { padding: 16 },
    card: { backgroundColor: '#0d1b35', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: '#1e3a6a' },
    cardTitulo: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 6 },
    cardMsg: { fontSize: 13, color: '#8a9bb0', lineHeight: 20, marginBottom: 10 },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
    cardDestino: { fontSize: 11, color: '#ffb300' },
    cardData: { fontSize: 11, color: '#4a6a8a' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#112244', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderTopWidth: 1, borderColor: '#1e3a6a' },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 16 },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 6 },
    input: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 14 },
    destBtn: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 0.5, borderColor: '#2a4a8a' },
    destBtnAtivo: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    destBtnTxt: { fontSize: 13, color: '#8a9bb0', fontWeight: '500' },
    modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
    btnCancelar: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2a4a8a' },
    btnCancelarTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    btnConfirmar: { flex: 1, backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnConfirmarTxt: { fontSize: 14, fontWeight: '700', color: '#fff' }
})