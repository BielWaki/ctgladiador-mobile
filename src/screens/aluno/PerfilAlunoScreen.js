import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, TextInput, Alert, Modal, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../../services/api'

export default function PerfilAlunoScreen({ navigation }) {
    const [usuario, setUsuario] = useState(null)
    const [perfil, setPerfil] = useState(null)
    const [loading, setLoading] = useState(true)
    const [modalEditar, setModalEditar] = useState(false)
    const [nome, setNome] = useState('')
    const [telefone, setTelefone] = useState('')
    const [dataNascimento, setDataNascimento] = useState('')
    const [salvando, setSalvando] = useState(false)
    const [modalSenha, setModalSenha] = useState(false)
    const [senhaAtual, setSenhaAtual] = useState('')
    const [novaSenha, setNovaSenha] = useState('')
    const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('')
    const [trocandoSenha, setTrocandoSenha] = useState(false)
    const [faixa, setFaixa] = useState('')
    const [presencas, setPresencas] = useState([])


    useEffect(() => { carregar() }, [])

    async function carregar() {
        try {
        const u = await AsyncStorage.getItem('usuario')
        setUsuario(JSON.parse(u))
        const res = await api.get('/auth/perfil')
        setPerfil(res.data)
        setNome(res.data.nome || '')
        setTelefone(res.data.telefone ? formatarTelefone(res.data.telefone) : '')
        setFaixa(res.data.aluno?.faixa || '')
        if (res.data.aluno?.dataNascimento) {
            const d = new Date(res.data.aluno.dataNascimento)
            const dia = String(d.getDate()).padStart(2, '0')
            const mes = String(d.getMonth() + 1).padStart(2, '0')
            const ano = d.getFullYear()
            setDataNascimento(`${dia}/${mes}/${ano}`)
            const resPresencas = await api.get('/presencas/aluno')
            setPresencas(resPresencas.data)
        }
        } catch (e) {}
        setLoading(false)
    }

    function formatarTelefone(t) {
        const nums = t.replace(/\D/g, '').slice(0, 11)
        if (nums.length <= 2) return nums
        if (nums.length <= 7) return `(${nums.slice(0,2)}) ${nums.slice(2)}`
        return `(${nums.slice(0,2)}) ${nums.slice(2,7)}-${nums.slice(7)}`
    }

    function formatarData(t) {
        const nums = t.replace(/\D/g, '').slice(0, 8)
        if (nums.length <= 2) return nums
        if (nums.length <= 4) return `${nums.slice(0,2)}/${nums.slice(2)}`
        return `${nums.slice(0,2)}/${nums.slice(2,4)}/${nums.slice(4)}`
    }

    async function salvarPerfil() {
        if (!nome) { Alert.alert('Erro', 'Nome não pode ficar vazio'); return }
        setSalvando(true)
        try {
        await api.put('/auth/perfil/aluno', { nome, telefone, dataNascimento })
        await AsyncStorage.setItem('usuario', JSON.stringify({ ...usuario, nome }))
        await api.put('/auth/perfil/aluno', { nome, telefone, dataNascimento, faixa })
        setModalEditar(false)
        await carregar()
        Alert.alert('✅ Sucesso!', 'Perfil atualizado!')
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível atualizar')
        } finally {
        setSalvando(false)
        }
    }

    async function trocarSenha() {
        if (!senhaAtual || !novaSenha || !confirmarNovaSenha) {
            Alert.alert('Erro', 'Preencha todos os campos')
            return
        }
        if (novaSenha !== confirmarNovaSenha) {
            Alert.alert('Erro', 'As senhas não coincidem')
            return
        }
        if (novaSenha.length < 6) {
            Alert.alert('Erro', 'A nova senha deve ter pelo menos 6 caracteres')
            return
        }
        setTrocandoSenha(true)
        try {
            await api.put('/auth/trocar-senha', { senhaAtual, novaSenha })
            setModalSenha(false)
            setSenhaAtual('')
            setNovaSenha('')
            setConfirmarNovaSenha('')
            Alert.alert('✅ Sucesso!', 'Senha alterada com sucesso!')
        } catch (e) {
            Alert.alert('Erro', e.response?.data?.erro || 'Não foi possível alterar a senha')
        } finally {
            setTrocandoSenha(false)
        }
    }

    async function handleLogout() {
        await AsyncStorage.clear()
        navigation.replace('Login')
    }

    function iniciais(nome) {
        if (!nome) return '?'
        return nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    }

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <View style={{ flex: 1 }}>
        <ScrollView style={s.container}>
            <View style={s.header}>
            <Text style={s.logo}>⚔ CT GLADIADOR FIGHT</Text>
            <Text style={s.titulo}>Meu <Text style={s.ac}>Perfil</Text></Text>
            </View>
            <View style={s.content}>
            <View style={s.card}>
                <View style={s.avatarBox}>
                <View style={s.avatar}>
                    <Text style={s.avatarTxt}>{iniciais(perfil?.nome)}</Text>
                </View>
                <Text style={s.nome}>{perfil?.nome}</Text>
                <Text style={s.tipo}>Aluno · CT Gladiador Fight</Text>
                </View>
            </View>

            <Text style={s.sec}>Meus dados</Text>
            <View style={s.infoCard}>
                <View style={s.infoRow}>
                <Text style={s.il}>Plano</Text>
                <Text style={s.iv}>{perfil?.aluno?.plano === 'PERSONAL_FIGHT' ? 'Personal Fight' : 'Coletivo'}</Text>
                </View>
                <View style={s.infoRow}>
                <Text style={s.il}>Modalidade</Text>
                <Text style={s.iv}>{perfil?.aluno?.modalidade?.replace('_', ' ') || 'Não informada'}</Text>
                </View>
                <View style={s.infoRow}>
                <Text style={s.il}>Faixa</Text>
                <Text style={s.iv}>{perfil?.aluno?.faixa || 'Não informada'}</Text>
                </View>
                <View style={s.infoRow}>
                <Text style={s.il}>Telefone</Text>
                <Text style={s.iv}>{perfil?.telefone ? formatarTelefone(perfil.telefone) : '—'}</Text>
                </View>
                <View style={[s.infoRow, { borderBottomWidth: 0 }]}>
                <Text style={s.il}>Nascimento</Text>
                <Text style={s.iv}>{dataNascimento || 'Não informado'}</Text>
                </View>
            </View>

            <Text style={s.sec}>Minha frequência</Text>
            <View style={s.infoCard}>
            {(() => {
                const mesAtual = new Date().getMonth() + 1
                const anoAtual = new Date().getFullYear()
                const presencasMes = presencas.filter(p => {
                const d = new Date(p.data)
                return d.getMonth() + 1 === mesAtual && d.getFullYear() === anoAtual
                })
                return (
                <>
                    <View style={s.infoRow}>
                    <Text style={s.il}>Presenças este mês</Text>
                    <Text style={[s.iv, { color: '#4caf50' }]}>{presencasMes.length} aulas</Text>
                    </View>
                    <View style={[s.infoRow, { borderBottomWidth: 0 }]}>
                    <Text style={s.il}>Total registrado</Text>
                    <Text style={s.iv}>{presencas.length} aulas</Text>
                    </View>
                </>
                )
            })()}
            </View>

            <TouchableOpacity style={s.btnEditar} onPress={() => setModalEditar(true)}>
                <Text style={s.btnEditarTxt}>✏️ Editar meus dados</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnSenha} onPress={() => setModalSenha(true)}>
                <Text style={s.btnSenhaTxt}>🔒 Alterar senha</Text>
            </TouchableOpacity>

            <Text style={s.sec}>Academia</Text>
            <View style={s.infoCard}>
                <View style={s.infoRow}>
                <Text style={s.il}>Professor Muay Thai</Text>
                <Text style={s.iv}>Jonathan Alcântara</Text>
                </View>
                <View style={[s.infoRow, { borderBottomWidth: 0 }]}>
                <Text style={s.il}>Professor Jiu-Jitsu</Text>
                <Text style={s.iv}>Alberto Baiano</Text>
                </View>
            </View>

            <TouchableOpacity style={s.btnLogout} onPress={handleLogout}>
                <Text style={s.btnLogoutTxt}>Sair da conta</Text>
            </TouchableOpacity>
            </View>
        </ScrollView>

        <Modal visible={modalEditar} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Editar Perfil</Text>

                    <Text style={s.label}>Nome completo</Text>
                    <TextInput style={s.input} value={nome} onChangeText={setNome} placeholderTextColor="#8a9bb0" placeholder="Seu nome" />

                    <Text style={s.label}>Telefone</Text>
                    <TextInput style={s.input} value={telefone} onChangeText={t => setTelefone(formatarTelefone(t))} placeholderTextColor="#8a9bb0" placeholder="(17) 99999-9999" keyboardType="phone-pad" maxLength={15} />

                    <Text style={s.label}>Data de nascimento</Text>
                    <TextInput style={s.input} value={dataNascimento} onChangeText={t => setDataNascimento(formatarData(t))} placeholderTextColor="#8a9bb0" placeholder="DD/MM/AAAA" keyboardType="numeric" maxLength={10} />

                    <Text style={s.label}>Faixa / Graduação</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            {(perfil?.aluno?.modalidade === 'JIU_JITSU'
                            ? ['Branca', 'Azul', 'Roxa', 'Marrom', 'Preta']
                            : ['Branca', 'Amarela', 'Laranja', 'Verde', 'Azul', 'Roxa', 'Marrom', 'Preta']
                            ).map(f => (
                            <TouchableOpacity
                                key={f}
                                style={[s.faixaBtn, faixa === f && s.faixaBtnAtivo]}
                                onPress={() => setFaixa(f)}>
                                <Text style={[s.faixaBtnTxt, faixa === f && { color: '#fff' }]}>{f}</Text>
                            </TouchableOpacity>
                            ))}
                        </View>
                        </ScrollView>
                    <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalEditar(false)}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={salvarPerfil} disabled={salvando}>
                        {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Salvar</Text>}
                    </TouchableOpacity>
                    </View>
                </View>
                </View>
            </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>

        <Modal visible={modalSenha} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                    <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Alterar Senha</Text>

                    <Text style={s.label}>Senha atual</Text>
                    <TextInput style={s.input} placeholder="••••••••" placeholderTextColor="#8a9bb0" secureTextEntry value={senhaAtual} onChangeText={setSenhaAtual} />

                    <Text style={s.label}>Nova senha</Text>
                    <TextInput style={s.input} placeholder="Mínimo 6 caracteres" placeholderTextColor="#8a9bb0" secureTextEntry value={novaSenha} onChangeText={setNovaSenha} />

                    <Text style={s.label}>Confirmar nova senha</Text>
                    <TextInput style={s.input} placeholder="Repita a nova senha" placeholderTextColor="#8a9bb0" secureTextEntry value={confirmarNovaSenha} onChangeText={setConfirmarNovaSenha} />

                    <View style={s.modalBtns}>
                        <TouchableOpacity style={s.btnCancelar} onPress={() => { setModalSenha(false); setSenhaAtual(''); setNovaSenha(''); setConfirmarNovaSenha('') }}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={s.btnConfirmar} onPress={trocarSenha} disabled={trocandoSenha}>
                        {trocandoSenha ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Alterar</Text>}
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
    content: { padding: 16 },
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginTop: 20, marginBottom: 10 },
    card: { backgroundColor: '#112244', borderRadius: 14, borderWidth: 0.5, borderColor: '#1e3a6a', padding: 20 },
    avatarBox: { alignItems: 'center' },
    avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#1a3a6a', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    avatarTxt: { fontSize: 26, fontWeight: '700', color: '#2196F3' },
    nome: { fontSize: 20, fontWeight: '800', color: '#fff' },
    tipo: { fontSize: 12, color: '#8a9bb0', marginTop: 4 },
    infoCard: { backgroundColor: '#0d1b35', borderRadius: 14, borderWidth: 0.5, borderColor: '#1e3a6a', paddingHorizontal: 16 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#1a2a4a' },
    il: { fontSize: 13, color: '#8a9bb0' },
    iv: { fontSize: 13, color: '#fff', fontWeight: '500' },
    btnEditar: { backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#2196F3' },
    btnEditarTxt: { fontSize: 14, fontWeight: '600', color: '#2196F3' },
    btnLogout: { backgroundColor: '#3a0f0f', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 20 },
    btnLogoutTxt: { fontSize: 14, fontWeight: '600', color: '#ef5350' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#112244', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderTopWidth: 1, borderColor: '#1e3a6a' },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 16 },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 6 },
    input: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 14 },
    modalBtns: { flexDirection: 'row', gap: 10 },
    btnCancelar: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2a4a8a' },
    btnCancelarTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    btnConfirmar: { flex: 1, backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnConfirmarTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
    btnSenha: { backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: '#8a9bb0' },
    btnSenhaTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    faixaBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#2a4a8a', backgroundColor: '#0d1b35' },
    faixaBtnAtivo: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    faixaBtnTxt: { fontSize: 12, fontWeight: '600', color: '#8a9bb0' },
})