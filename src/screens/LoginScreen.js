import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, TouchableWithoutFeedback, Keyboard, Modal, KeyboardAvoidingView, Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../services/api'

export default function LoginScreen({ navigation }) {
    const [telefone, setTelefone] = useState('')
    const [senha, setSenha] = useState('')
    const [tipo, setTipo] = useState('ALUNO')
    const [loading, setLoading] = useState(false)
    const [modalRecuperar, setModalRecuperar] = useState(false)
    const [telRecuperar, setTelRecuperar] = useState('')
    const [dataNascRecuperar, setDataNascRecuperar] = useState('')
    const [recuperando, setRecuperando] = useState(false)
    const [mostrarSenha, setMostrarSenha] = useState(false)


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

    async function handleLogin() {
        if (!telefone || !senha) {
        Alert.alert('Erro', 'Preencha todos os campos')
        return
        }
        setLoading(true)
        try {
        const res = await api.post('/auth/login', {
            telefone: telefone.replace(/\D/g, ''),
            senha
        })
        await AsyncStorage.setItem('token', res.data.token)
        await AsyncStorage.setItem('usuario', JSON.stringify(res.data.usuario))

        if (res.data.usuario.tipo === 'PROFESSOR') {
            navigation.replace('ProfessorTabs')
        } else {
            navigation.replace('AlunoTabs')
        }
        } catch (erro) {
        Alert.alert('Erro', 'Telefone ou senha incorretos')
        } finally {
        setLoading(false)
        }
    }

    async function handleRecuperarSenha() {
        if (!telRecuperar || !dataNascRecuperar) {
        Alert.alert('Erro', 'Preencha telefone e data de nascimento')
        return
        }
        setRecuperando(true)
        try {
        const res = await api.post('/auth/recuperar-senha', {
            telefone: telRecuperar.replace(/\D/g, ''),
            dataNascimento: dataNascRecuperar
        })
        setModalRecuperar(false)
        setTelRecuperar('')
        setDataNascRecuperar('')
        Alert.alert(
            '✅ Senha redefinida!',
            `Olá ${res.data.nome}!\n\nSua nova senha temporária é:\n\n${res.data.senhaTemporaria}\n\nAnote e faça login normalmente.`,
            [{ text: 'OK' }]
        )
        } catch (erro) {
        Alert.alert('Erro', erro.response?.data?.erro || 'Dados não conferem')
        } finally {
        setRecuperando(false)
        }
    }

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
            style={s.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={s.header}>
            <Text style={s.logo}>⚔</Text>
            <Text style={s.titulo}>CT GLADIADOR FIGHT</Text>
            <Text style={s.sub}>BURITAMA · SP</Text>
            </View>

            <View style={s.form}>
            <View style={s.tipoBtns}>
                <TouchableOpacity
                style={[s.tipoBtn, tipo === 'ALUNO' && s.tipoBtnAtivo]}
                onPress={() => setTipo('ALUNO')}>
                <Text style={[s.tipoBtnTxt, tipo === 'ALUNO' && s.tipoBtnTxtAtivo]}>Sou Aluno</Text>
                </TouchableOpacity>
                <TouchableOpacity
                style={[s.tipoBtn, tipo === 'PROFESSOR' && s.tipoBtnAtivo]}
                onPress={() => setTipo('PROFESSOR')}>
                <Text style={[s.tipoBtnTxt, tipo === 'PROFESSOR' && s.tipoBtnTxtAtivo]}>Sou Professor</Text>
                </TouchableOpacity>
            </View>

            <Text style={s.label}>Telefone</Text>
            <TextInput
                style={s.input}
                placeholder="(17) 99999-9999"
                placeholderTextColor="#8a9bb0"
                keyboardType="phone-pad"
                value={telefone}
                onChangeText={t => setTelefone(formatarTelefone(t))}
                returnKeyType="next"
                maxLength={15}
            />

            <View style={{ position: 'relative' }}>
            <TextInput
                style={s.input}
                placeholder="••••••••"
                placeholderTextColor="#8a9bb0"
                secureTextEntry={!mostrarSenha}
                value={senha}
                onChangeText={setSenha}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
                style={{ position: 'absolute', right: 14, top: 14 }}
                onPress={() => setMostrarSenha(!mostrarSenha)}>
                <Text style={{ fontSize: 18 }}>{mostrarSenha ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
            </View>

            <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
                {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={s.btnTxt}>Entrar</Text>
                }
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => setModalRecuperar(true)}
                style={{ marginTop: 14, alignItems: 'center' }}>
                <Text style={{ fontSize: 13, color: '#8a9bb0' }}>
                Esqueceu a senha? <Text style={{ color: '#2196F3', fontWeight: '600' }}>Recuperar acesso</Text>
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => navigation.navigate('Cadastro')}
                style={{ marginTop: 10, alignItems: 'center' }}>
                <Text style={{ fontSize: 13, color: '#8a9bb0' }}>
                Novo aluno? <Text style={{ color: '#2196F3', fontWeight: '600' }}>Cadastre-se aqui</Text>
                </Text>
            </TouchableOpacity>
            </View>

            <Modal visible={modalRecuperar} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                    <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Recuperar Senha</Text>
                    <Text style={s.modalSub}>Informe seu telefone e data de nascimento para confirmar sua identidade.</Text>

                    <Text style={s.label}>Telefone</Text>
                    <TextInput
                        style={s.input}
                        placeholder="(17) 99999-9999"
                        placeholderTextColor="#8a9bb0"
                        keyboardType="phone-pad"
                        value={telRecuperar}
                        onChangeText={t => setTelRecuperar(formatarTelefone(t))}
                        maxLength={15}
                    />

                    <Text style={s.label}>Data de nascimento</Text>
                    <TextInput
                        style={s.input}
                        placeholder="DD/MM/AAAA"
                        placeholderTextColor="#8a9bb0"
                        keyboardType="numeric"
                        value={dataNascRecuperar}
                        onChangeText={t => setDataNascRecuperar(formatarData(t))}
                        maxLength={10}
                    />

                    <View style={s.modalBtns}>
                        <TouchableOpacity style={s.btnCancelar} onPress={() => { setModalRecuperar(false); setTelRecuperar(''); setDataNascRecuperar('') }}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={s.btnConfirmar} onPress={handleRecuperarSenha} disabled={recuperando}>
                        {recuperando
                            ? <ActivityIndicator color="#fff" size="small" />
                            : <Text style={s.btnConfirmarTxt}>Recuperar</Text>
                        }
                        </TouchableOpacity>
                    </View>
                    </View>
                </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
            </Modal>
        </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
    )
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#060d1a', justifyContent: 'center', padding: 24 },
    header: { alignItems: 'center', marginBottom: 40 },
    logo: { fontSize: 48, marginBottom: 8 },
    titulo: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 1 },
    sub: { fontSize: 12, color: '#8a9bb0', marginTop: 4, letterSpacing: 2 },
    form: { backgroundColor: '#112244', borderRadius: 16, padding: 20, borderWidth: 0.5, borderColor: '#1e3a6a' },
    tipoBtns: { flexDirection: 'row', backgroundColor: '#0d1b35', borderRadius: 10, padding: 4, marginBottom: 20 },
    tipoBtn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
    tipoBtnAtivo: { backgroundColor: '#2196F3' },
    tipoBtnTxt: { fontSize: 13, fontWeight: '600', color: '#8a9bb0' },
    tipoBtnTxtAtivo: { color: '#fff' },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 6 },
    input: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 14 },
    btn: { backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
    btnTxt: { fontSize: 15, fontWeight: '700', color: '#fff' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#112244', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderTopWidth: 1, borderColor: '#1e3a6a' },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 8 },
    modalSub: { fontSize: 13, color: '#8a9bb0', marginBottom: 16, lineHeight: 20 },
    modalBtns: { flexDirection: 'row', gap: 10, marginTop: 4 },
    btnCancelar: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2a4a8a' },
    btnCancelarTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    btnConfirmar: { flex: 1, backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnConfirmarTxt: { fontSize: 14, fontWeight: '700', color: '#fff' }
})