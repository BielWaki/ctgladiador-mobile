import { useState,  useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView, TouchableWithoutFeedback, Keyboard } from 'react-native'
import { KeyboardAvoidingView, Platform } from 'react-native'
import api from '../services/api'

export default function CadastroScreen({ navigation }) {
    const [nome, setNome] = useState('')
    const [telefone, setTelefone] = useState('')
    const [cpf, setCpf] = useState('')
    const [senha, setSenha] = useState('')
    const [confirmarSenha, setConfirmarSenha] = useState('')
    const [plano, setPlano] = useState('COLETIVO')
    const [modalidade, setModalidade] = useState('MUAY_THAI')
    const [dataNascimento, setDataNascimento] = useState('')
    const [loading, setLoading] = useState(false)
    const [mostrarSenha, setMostrarSenha] = useState(false)
    const [mostrarConfirmar, setMostrarConfirmar] = useState(false)
    const [valoresPlanos, setValoresPlanos] = useState([])

    useEffect(() => {
    api.get('/valores').then(r => setValoresPlanos(r.data)).catch(() => {})
    }, [])

    function formatarTelefone(t) {
        const nums = t.replace(/\D/g, '').slice(0, 11)
        if (nums.length <= 2) return nums
        if (nums.length <= 7) return `(${nums.slice(0,2)}) ${nums.slice(2)}`
        return `(${nums.slice(0,2)}) ${nums.slice(2,7)}-${nums.slice(7)}`
    }

    function formatarCPF(t) {
        const nums = t.replace(/\D/g, '').slice(0, 11)
        if (nums.length <= 3) return nums
        if (nums.length <= 6) return `${nums.slice(0,3)}.${nums.slice(3)}`
        if (nums.length <= 9) return `${nums.slice(0,3)}.${nums.slice(3,6)}.${nums.slice(6)}`
        return `${nums.slice(0,3)}.${nums.slice(3,6)}.${nums.slice(6,9)}-${nums.slice(9)}`
    }

    function formatarData(t) {
        const nums = t.replace(/\D/g, '').slice(0, 8)
        if (nums.length <= 2) return nums
        if (nums.length <= 4) return `${nums.slice(0,2)}/${nums.slice(2)}`
        return `${nums.slice(0,2)}/${nums.slice(2,4)}/${nums.slice(4)}`
    }

    async function handleCadastro() {
        if (!nome || !telefone || !senha || !confirmarSenha) {
        Alert.alert('Erro', 'Preencha todos os campos obrigatórios')
        return
        }
        if (senha !== confirmarSenha) {
        Alert.alert('Erro', 'As senhas não coincidem')
        return
        }
        if (senha.length < 6) {
        Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres')
        return
        }

        let dataISO = null
        if (dataNascimento.length === 10) {
        const [dia, mes, ano] = dataNascimento.split('/')
        dataISO = `${ano}-${mes}-${dia}`
        }

        setLoading(true)
        try {
        await api.post('/auth/registro', {
            nome,
            telefone: telefone.replace(/\D/g, ''),
            cpf: cpf ? cpf.replace(/\D/g, '') : undefined,
            senha,
            tipo: 'ALUNO',
            plano,
            modalidade,
            dataNascimento: dataISO
        })
        Alert.alert('✅ Cadastro realizado!', 'Faça login para continuar.', [
            { text: 'OK', onPress: () => navigation.navigate('Login') }
        ])
        } catch (erro) {
        Alert.alert('Erro', 'Telefone ou CPF já cadastrado')
        } finally {
        setLoading(false)
        }
    }

    const modalidades = [
        { key: 'MUAY_THAI', label: 'Muay Thai', emoji: '🥊' },
        { key: 'JIU_JITSU', label: 'Jiu-Jitsu', emoji: '🥋' },
        { key: 'CROSS_COMBAT', label: 'Cross Combat', emoji: '💪' },
    ]

    const valorColetivo = valoresPlanos.find(v => v.plano === 'COLETIVO' && v.modalidade === modalidade)
    const valorPersonal = valoresPlanos.find(v => v.plano === 'PERSONAL_FIGHT' && v.modalidade === modalidade)

    return (
    <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: '#060d1a' }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 60 }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 20 }}>
            <Text style={{ color: '#2196F3', fontSize: 14 }}>← Voltar</Text>
        </TouchableOpacity>

            <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <Text style={s.logo}>⚔</Text>
            <Text style={s.titulo}>NOVO ALUNO</Text>
            <Text style={s.sub}>CT GLADIADOR FIGHT</Text>
            </View>

            <View style={s.form}>
            <Text style={s.label}>Nome completo *</Text>
            <TextInput style={s.input} placeholder="Seu nome" placeholderTextColor="#8a9bb0" value={nome} onChangeText={setNome} />

            <Text style={s.label}>Telefone *</Text>
            <TextInput style={s.input} placeholder="(17) 99999-9999" placeholderTextColor="#8a9bb0" keyboardType="phone-pad" value={telefone} onChangeText={t => setTelefone(formatarTelefone(t))} maxLength={15} />

            <Text style={s.label}>Data de nascimento</Text>
            <TextInput style={s.input} placeholder="DD/MM/AAAA" placeholderTextColor="#8a9bb0" keyboardType="numeric" value={dataNascimento} onChangeText={t => setDataNascimento(formatarData(t))} maxLength={10} />

            <Text style={s.label}>CPF (opcional)</Text>
            <TextInput style={s.input} placeholder="000.000.000-00" placeholderTextColor="#8a9bb0" keyboardType="numeric" value={cpf} onChangeText={t => setCpf(formatarCPF(t))} maxLength={14} />

            <View style={{ position: 'relative' }}>
            <TextInput
                style={s.input}
                placeholder="••••••••"
                placeholderTextColor="#8a9bb0"
                secureTextEntry={!mostrarSenha}
                value={senha}
                onChangeText={setSenha}
                returnKeyType="done"
            />
            <TouchableOpacity
                style={{ position: 'absolute', right: 14, top: 14 }}
                onPress={() => setMostrarSenha(!mostrarSenha)}>
                <Text style={{ fontSize: 18 }}>{mostrarSenha ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
            </View>
            
            <View style={{ position: 'relative' }}>
            <TextInput style={s.input} placeholder="Repita a senha" placeholderTextColor="#8a9bb0" secureTextEntry={!mostrarConfirmar} value={confirmarSenha} onChangeText={setConfirmarSenha} />
            <TouchableOpacity style={{ position: 'absolute', right: 14, top: 14 }} onPress={() => setMostrarConfirmar(!mostrarConfirmar)}>
                <Text style={{ fontSize: 18 }}>{mostrarConfirmar ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
            </View>

            <Text style={s.label}>Modalidade</Text>
            <View style={s.modRow}>
                {modalidades.map(m => (
                <TouchableOpacity
                    key={m.key}
                    style={[s.modBtn, modalidade === m.key && s.modBtnAtivo]}
                    onPress={() => setModalidade(m.key)}>
                    <Text style={{ fontSize: 20 }}>{m.emoji}</Text>
                    <Text style={[s.modBtnTxt, modalidade === m.key && { color: '#fff' }]}>{m.label}</Text>
                </TouchableOpacity>
                ))}
            </View>

            <Text style={s.label}>Plano</Text>
            <View style={s.planoBtns}>
                <TouchableOpacity
                style={[s.planoBtn, plano === 'COLETIVO' && s.planoBtnAtivo]}
                onPress={() => setPlano('COLETIVO')}>
                <Text style={[s.planoBtnSub, plano === 'COLETIVO' && { color: '#fff' }]}>
                    {valorColetivo ? `R$ ${valorColetivo.valor.toFixed(2)}/mês` : 'Consultar valor'}

                </Text>
                <Text style={[s.planoBtnSub, plano === 'COLETIVO' && { color: '#fff' }]}>Turma com mais alunos</Text>
                </TouchableOpacity>
                <TouchableOpacity
                style={[s.planoBtn, plano === 'PERSONAL_FIGHT' && s.planoBtnAtivo]}
                onPress={() => setPlano('PERSONAL_FIGHT')}>
                <Text style={[s.planoBtnSub, plano === 'PERSONAL_FIGHT' && { color: '#fff' }]}>
                    {valorPersonal ? `R$ ${valorPersonal.valor.toFixed(2)}/mês` : 'Consultar valor'}
                </Text>
                <Text style={[s.planoBtnSub, plano === 'PERSONAL_FIGHT' && { color: '#fff' }]}>Até 4 alunos</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={s.btn} onPress={handleCadastro} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnTxt}>Criar conta</Text>}
            </TouchableOpacity>
            </View>
        </ScrollView>
    </KeyboardAvoidingView>
    )
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#060d1a' },
    logo: { fontSize: 40, marginBottom: 6 },
    titulo: { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: 1 },
    sub: { fontSize: 11, color: '#8a9bb0', marginTop: 2, letterSpacing: 2 },
    form: { backgroundColor: '#112244', borderRadius: 16, padding: 20, borderWidth: 0.5, borderColor: '#1e3a6a' },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 6 },
    input: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 14 },
    modRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
    modBtn: { flex: 1, alignItems: 'center', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#2a4a8a', backgroundColor: '#0d1b35', gap: 4 },
    modBtnAtivo: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    modBtnTxt: { fontSize: 10, fontWeight: '600', color: '#8a9bb0' },
    planoBtns: { gap: 8, marginBottom: 16 },
    planoBtn: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, borderWidth: 0.5, borderColor: '#2a4a8a' },
    planoBtnAtivo: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    planoBtnTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    planoBtnTxtAtivo: { color: '#fff' },
    planoBtnSub: { fontSize: 11, color: '#8a9bb0', marginTop: 2 },
    btn: { backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
    btnTxt: { fontSize: 15, fontWeight: '700', color: '#fff' }
})