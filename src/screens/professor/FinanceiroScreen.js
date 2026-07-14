import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Modal, TextInput, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform, Alert } from 'react-native'
import api from '../../services/api'

export default function FinanceiroScreen() {
    const [gastos, setGastos] = useState([])
    const [dashboard, setDashboard] = useState(null)
    const [totalGastos, setTotalGastos] = useState(0)
    const [loading, setLoading] = useState(true)
    const [modalGasto, setModalGasto] = useState(false)
    const [categoria, setCategoria] = useState('ALUGUEL')
    const [descricao, setDescricao] = useState('')
    const [valor, setValor] = useState('')
    const [salvando, setSalvando] = useState(false)
    const [mesSelecionado, setMesSelecionado] = useState(new Date().getMonth() + 1)
    const [anoSelecionado, setAnoSelecionado] = useState(new Date().getFullYear())
    const mes = mesSelecionado
    const ano = anoSelecionado


    const categorias = [
        { key: 'ALUGUEL', label: 'Aluguel', emoji: '🏠' },
        { key: 'ENERGIA', label: 'Energia', emoji: '⚡' },
        { key: 'AGUA', label: 'Água', emoji: '💧' },
        { key: 'EQUIPAMENTOS', label: 'Equipamentos', emoji: '🥊' },
        { key: 'MANUTENCAO', label: 'Manutenção', emoji: '🛠️' },
        { key: 'OUTROS', label: 'Outros', emoji: '📦' },
    ]

    useEffect(() => { carregar() }, [mesSelecionado, anoSelecionado])

    async function carregar() {
        try {
        const [resGastos, resDash] = await Promise.all([
            api.get(`/gastos?mes=${mes}&ano=${ano}`),
            api.get('/pagamentos/dashboard')
        ])
        setGastos(resGastos.data.gastos)
        setTotalGastos(resGastos.data.total)
        setDashboard(resDash.data)
        } catch (e) {}
        setLoading(false)
    }

    async function adicionarGasto() {
        if (!descricao || !valor) { Alert.alert('Erro', 'Preencha todos os campos'); return }
        setSalvando(true)
        try {
        await api.post('/gastos', {
            categoria,
            descricao,
            valor: parseFloat(valor),
            mes,
            ano
        })
        setModalGasto(false)
        setDescricao('')
        setValor('')
        setCategoria('ALUGUEL')
        await carregar()
        Alert.alert('✅ Sucesso!', 'Gasto adicionado!')
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível adicionar o gasto')
        } finally {
        setSalvando(false)
        }
    }

    async function deletarGasto(id) {
        Alert.alert('Confirmar', 'Deseja remover este gasto?', [
        { text: 'Cancelar', style: 'cancel' },
        {
            text: 'Remover', style: 'destructive',
            onPress: async () => {
            try {
                await api.delete(`/gastos/${id}`)
                await carregar()
            } catch (e) {
                Alert.alert('Erro', 'Não foi possível remover')
            }
            }
        }
        ])
    }

    function mesAnterior() {
    if (mesSelecionado === 1) { setMesSelecionado(12); setAnoSelecionado(a => a - 1) }
    else setMesSelecionado(m => m - 1)
    }

    function proximoMes() {
    if (mesSelecionado === 12) { setMesSelecionado(1); setAnoSelecionado(a => a + 1) }
    else setMesSelecionado(m => m + 1)
    }

    const lucro = (dashboard?.receitaMes || 0) - totalGastos
    const margem = dashboard?.receitaMes > 0 ? Math.round((lucro / dashboard.receitaMes) * 100) : 0
    const emojiCat = Object.fromEntries(categorias.map(c => [c.key, c.emoji]))

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <View style={{ flex: 1 }}>
        <ScrollView style={s.container}>
            <View style={s.header}>
            <View style={s.headerRow}>
                <View>
                <Text style={s.logo}>⚔ FINANCEIRO</Text>
                <Text style={s.titulo}>Receita e <Text style={s.ac}>Gastos</Text></Text>
                </View>
                <TouchableOpacity style={s.btnNovo} onPress={() => setModalGasto(true)}>
                <Text style={s.btnNovoTxt}>+ Gasto</Text>
                </TouchableOpacity>
            </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#0d1b35' }}>
                <TouchableOpacity onPress={mesAnterior} style={{ padding: 8 }}>
                    <Text style={{ color: '#2196F3', fontSize: 20 }}>‹</Text>
                </TouchableOpacity>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>
                    {new Date(ano, mes - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </Text>
                <TouchableOpacity onPress={proximoMes} style={{ padding: 8 }}>
                    <Text style={{ color: '#2196F3', fontSize: 20 }}>›</Text>
                </TouchableOpacity>
            </View>
            <View style={s.content}>
            <View style={s.grid}>
                <View style={s.mc}>
                <Text style={[s.mv, { color: '#4caf50' }]}>R${dashboard?.receitaMes || 0}</Text>
                <Text style={s.ml}>Receita</Text>
                </View>
                <View style={s.mc}>
                <Text style={[s.mv, { color: '#ef5350' }]}>R${totalGastos}</Text>
                <Text style={s.ml}>Gastos</Text>
                </View>
            </View>

            <View style={[s.mc, { marginBottom: 16, borderRadius: 12 }]}>
                <Text style={{ fontSize: 12, color: '#8a9bb0', marginBottom: 4 }}>Lucro líquido do mês</Text>
                <Text style={[s.mv, { color: lucro >= 0 ? '#4caf50' : '#ef5350', fontSize: 28 }]}>R${lucro}</Text>
                <View style={s.progressBg}>
                <View style={[s.progressFill, { width: `${Math.min(Math.max(margem, 0), 100)}%` }]} />
                </View>
                <Text style={{ fontSize: 11, color: '#8a9bb0', marginTop: 4 }}>Margem de {margem}%</Text>
            </View>

            <Text style={s.sec}>Gastos de {mes}/{ano}</Text>
            {gastos.map(g => (
                <TouchableOpacity key={g.id} style={s.gastoCard} onLongPress={() => deletarGasto(g.id)}>
                <View style={s.gastoHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                    <Text style={{ fontSize: 18 }}>{emojiCat[g.categoria] || '📦'}</Text>
                    <View style={{ flex: 1 }}>
                        <Text style={s.gastoNome}>{g.descricao}</Text>
                        <Text style={{ fontSize: 11, color: '#8a9bb0', marginTop: 2 }}>{g.categoria}</Text>
                    </View>
                    </View>
                    <Text style={s.gastoVal}>R${g.valor}</Text>
                </View>
                </TouchableOpacity>
            ))}

            {gastos.length === 0 && (
                <View style={s.vazio}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>📋</Text>
                <Text style={{ fontSize: 14, color: '#8a9bb0' }}>Nenhum gasto cadastrado</Text>
                <Text style={{ fontSize: 12, color: '#4a6a8a', marginTop: 4 }}>Toque em "+ Gasto" para adicionar</Text>
                </View>
            )}

            <Text style={{ fontSize: 11, color: '#4a6a8a', textAlign: 'center', marginTop: 8 }}>
                Segure um gasto para remover
            </Text>
            </View>
        </ScrollView>

        <Modal visible={modalGasto} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Novo Gasto</Text>

                    <Text style={s.label}>Categoria</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        {categorias.map(c => (
                        <TouchableOpacity
                            key={c.key}
                            style={[s.catBtn, categoria === c.key && s.catBtnAtivo]}
                            onPress={() => setCategoria(c.key)}>
                            <Text style={{ fontSize: 16 }}>{c.emoji}</Text>
                            <Text style={[s.catBtnTxt, categoria === c.key && { color: '#fff' }]}>{c.label}</Text>
                        </TouchableOpacity>
                        ))}
                    </View>
                    </ScrollView>

                    <Text style={s.label}>Descrição</Text>
                    <TextInput
                    style={s.input}
                    placeholder="Ex: Aluguel mensal"
                    placeholderTextColor="#8a9bb0"
                    value={descricao}
                    onChangeText={setDescricao}
                    />

                    <Text style={s.label}>Valor (R$)</Text>
                    <TextInput
                    style={s.input}
                    placeholder="Ex: 1200"
                    placeholderTextColor="#8a9bb0"
                    keyboardType="numeric"
                    value={valor}
                    onChangeText={setValor}
                    />

                    <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalGasto(false)}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={adicionarGasto} disabled={salvando}>
                        {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Adicionar</Text>}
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
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
    grid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
    mc: { flex: 1, backgroundColor: '#0d1b35', borderWidth: 0.5, borderColor: '#1e3a6a', padding: 14, alignItems: 'center' },
    mv: { fontSize: 22, fontWeight: '700' },
    ml: { fontSize: 11, color: '#8a9bb0', marginTop: 3 },
    progressBg: { height: 7, backgroundColor: '#1a2a4a', borderRadius: 4, width: '100%', marginTop: 8 },
    progressFill: { height: 7, backgroundColor: '#4caf50', borderRadius: 4 },
    gastoCard: { backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 0.5, borderColor: '#1e3a6a' },
    gastoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    gastoNome: { fontSize: 13, fontWeight: '600', color: '#fff' },
    gastoVal: { fontSize: 14, fontWeight: '700', color: '#ef5350' },
    vazio: { alignItems: 'center', paddingVertical: 40 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#112244', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderTopWidth: 1, borderColor: '#1e3a6a' },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 16 },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 6 },
    input: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 14 },
    catBtn: { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#2a4a8a', backgroundColor: '#0d1b35', gap: 4 },
    catBtnAtivo: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    catBtnTxt: { fontSize: 11, fontWeight: '600', color: '#8a9bb0' },
    modalBtns: { flexDirection: 'row', gap: 10, marginTop: 4 },
    btnCancelar: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2a4a8a' },
    btnCancelarTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    btnConfirmar: { flex: 1, backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnConfirmarTxt: { fontSize: 14, fontWeight: '700', color: '#fff' }
})