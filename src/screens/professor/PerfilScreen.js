import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, TouchableWithoutFeedback, Keyboard,  KeyboardAvoidingView, Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../../services/api'

export default function PerfilScreen({ navigation }) {
    const [usuario, setUsuario] = useState(null)
    const [chavePix, setChavePix] = useState('')
    const [salvando, setSalvando] = useState(false)
    const [loading, setLoading] = useState(true)
    const [valoresEdit, setValoresEdit] = useState({})
    const [perfil, setPerfil] = useState(null)
    const [valores, setValores] = useState([])

    

    useEffect(() => {
        carregar()
    }, [])

    async function carregar() {
    try {
        const u = await AsyncStorage.getItem('usuario')
        setUsuario(JSON.parse(u))
        const res = await api.get('/auth/perfil')
        setPerfil(res.data)
        setChavePix(res.data.professor?.chavePix || '')
        const resValores = await api.get('/valores')
        setValores(resValores.data)
        const obj = {}
        resValores.data.forEach(v => { obj[`${v.plano}_${v.modalidade}`] = v.valor.toFixed(2) })
        setValoresEdit(obj)
    } catch (e) {}
    finally {
        setLoading(false)
        }
    }
    
    async function salvarChavePix() {
        if (!chavePix) {
        Alert.alert('Erro', 'Digite a chave Pix')
        return
        }
        setSalvando(true)
        try {
        await api.put('/auth/perfil', { chavePix })
        Alert.alert('✅ Salvo!', 'Chave Pix atualizada com sucesso!')
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível salvar')
        } finally {
        setSalvando(false)
        }
    }

    async function handleLogout() {
        await AsyncStorage.clear()
        navigation.replace('Login')
    }

    async function salvarValor(plano, modalidade, valor) {
    try {
        await api.put(`/valores/${plano}/${modalidade}`, { valor: parseFloat(valor) })
        Alert.alert('✅', 'Valor atualizado!')
    } catch (e) {
        Alert.alert('Erro', 'Não foi possível salvar')
    }
}

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

        <ScrollView style={s.container}>
            <View style={s.header}>
            <Text style={s.logo}>⚔ PERFIL</Text>
            <Text style={s.titulo}>Meu <Text style={s.ac}>Perfil</Text></Text>
            </View>
            <View style={s.content}>
            <View style={s.card} style={{ backgroundColor: '#112244', borderRadius: 14, padding: 16, borderWidth: 0.5, borderColor: '#1e3a6a', marginBottom: 16 }}>
                <View style={{ alignItems: 'center', marginBottom: 16 }}>
                <View style={s.avatar}>
                    <Text style={s.avatarTxt}>JA</Text>
                </View>
                <Text style={s.nome}>{usuario?.nome}</Text>
                <Text style={s.tipo}>Professor · CT Gladiador Fight</Text>
                </View>
            </View>

            <Text style={s.sec}>Chave Pix para recebimento</Text>
            <View style={{ backgroundColor: '#0d1b35', borderRadius: 14, padding: 16, borderWidth: 0.5, borderColor: '#1e3a6a' }}>
                <Text style={s.label}>Chave Pix (telefone, CPF ou email)</Text>
                <TextInput
                style={s.input}
                placeholder="Ex: 17999999999"
                placeholderTextColor="#8a9bb0"
                value={chavePix}
                onChangeText={setChavePix}
                keyboardType="default"
                />
                <Text style={{ fontSize: 11, color: '#8a9bb0', marginBottom: 12 }}>
                Esta chave aparecerá para os alunos na tela de pagamento.
                </Text>
                <TouchableOpacity style={s.btn} onPress={salvarChavePix} disabled={salvando}>
                {salvando
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={s.btnTxt}>💾 Salvar chave Pix</Text>
                }
                </TouchableOpacity>
            </View>
            <Text style={s.sec}>Valores dos planos</Text>
            <View style={{ backgroundColor: '#0d1b35', borderRadius: 14, padding: 16, borderWidth: 0.5, borderColor: '#1e3a6a', marginBottom: 12 }}>
            {[
                { plano: 'COLETIVO', modalidade: 'MUAY_THAI', label: '🥊 Muay Thai Coletivo' },
                { plano: 'PERSONAL_FIGHT', modalidade: 'MUAY_THAI', label: '🥊 Muay Thai Personal' },
                { plano: 'COLETIVO', modalidade: 'JIU_JITSU', label: '🥋 Jiu-Jitsu Coletivo' },
                { plano: 'PERSONAL_FIGHT', modalidade: 'JIU_JITSU', label: '🥋 Jiu-Jitsu Personal' },
                { plano: 'COLETIVO', modalidade: 'CROSS_COMBAT', label: '💪 Cross Combat Coletivo' },
                { plano: 'PERSONAL_FIGHT', modalidade: 'CROSS_COMBAT', label: '💪 Cross Combat Personal' },
            ]
            .filter(o => o.modalidade === perfil?.professor?.modalidade)
            .map(p => {
            const key = `${p.plano}_${p.modalidade}`
            return (
                <View key={key} style={{ marginBottom: 12 }}>
                    <Text style={s.label}>{p.label}</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TextInput
                        style={[s.input, { flex: 1, marginBottom: 0 }]}
                        placeholder="R$ 0,00"
                        placeholderTextColor="#8a9bb0"
                        keyboardType="numeric"
                        value={`R$ ${valoresEdit[key] || '0.00'}`}
                        onChangeText={v => {
                        const nums = v.replace(/[^0-9]/g, '')
                        const valor = (parseInt(nums || '0') / 100).toFixed(2)
                        setValoresEdit(prev => ({ ...prev, [key]: valor }))
                        }}
                    />
                    <TouchableOpacity
                        style={{ backgroundColor: '#2196F3', borderRadius: 10, padding: 14, justifyContent: 'center' }}
                        onPress={() => salvarValor(p.plano, p.modalidade, valoresEdit[key])}>
                        <Text style={{ color: '#fff', fontWeight: '700' }}>Salvar</Text>
                    </TouchableOpacity>
                    </View>
                </View>
                )
            })}
            </View>

            <TouchableOpacity style={s.btnLogout} onPress={handleLogout}>
                <Text style={s.btnLogoutTxt}>Sair da conta</Text>
            </TouchableOpacity>
            </View>
        </ScrollView>
        </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
)}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#060d1a' },
    header: { padding: 20, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#1a2a4a' },
    logo: { fontSize: 13, fontWeight: '600', color: '#2196F3' },
    titulo: { fontSize: 18, fontWeight: '600', color: '#fff', marginTop: 6 },
    ac: { color: '#2196F3' },
    content: { padding: 16 },
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },
    avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#1a3a6a', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    avatarTxt: { fontSize: 24, fontWeight: '700', color: '#2196F3' },
    nome: { fontSize: 18, fontWeight: '700', color: '#fff' },
    tipo: { fontSize: 12, color: '#8a9bb0', marginTop: 4 },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 8 },
    input: { backgroundColor: '#060d1a', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 10 },
    btn: { backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
    btnLogout: { backgroundColor: '#3a0f0f', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 20 },
    btnLogoutTxt: { fontSize: 14, fontWeight: '600', color: '#ef5350' }
})