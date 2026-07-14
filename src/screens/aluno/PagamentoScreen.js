import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, Clipboard } from 'react-native'
import api from '../../services/api'

export default function PagamentoScreen() {
    const [pagamentos, setPagamentos] = useState([])
    const [perfil, setPerfil] = useState(null)
    const [loading, setLoading] = useState(true)
    const [valoresPlanos, setValoresPlanos] = useState([])

    useEffect(() => {
        carregar()
    }, [])

    async function carregar() {
        try {
        const [resPag, resPerfil, resValores] = await Promise.all([
            api.get('/pagamentos/meus'),
            api.get('/auth/perfil'),
            api.get('/valores')
        ])
        setPagamentos(resPag.data)
        setPerfil(resPerfil.data)
        setValoresPlanos(resValores.data)
        } catch (e) {}
        setLoading(false)
    }

    async function copiarChavePix(chave) {
        Clipboard.setString(chave)
        Alert.alert('✅ Copiado!', 'Chave Pix copiada! Abra seu banco e cole na área de Pix.')
    }

    const ultimoPagamento = pagamentos[0]
    const chavePix = perfil?.aluno ? null : null
    const planoAluno = perfil?.aluno?.plano
    const modalidadeAluno = perfil?.aluno?.modalidade
    const valorPlano = valoresPlanos.find(v => v.plano === planoAluno && v.modalidade === modalidadeAluno)

    async function buscarChavePix() {
        try {
        const res = await api.get('/turmas')
        if (res.data.length > 0) {
            const turma = res.data[0]
            return turma.professor?.chavePix || null
        }
        } catch (e) {}
        return null
    }

    const [chaveProfessor, setChaveProfessor] = useState(null)

    useEffect(() => {
        buscarChavePix().then(chave => setChaveProfessor(chave))
    }, [])

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <ScrollView style={s.container}>
        <View style={s.header}>
            <Text style={s.logo}>⚔ CT GLADIADOR FIGHT</Text>
            <Text style={s.titulo}>Meus <Text style={s.ac}>Pagamentos</Text></Text>
        </View>
        <View style={s.content}>

            <View style={s.card}>
            <View style={s.cardRow}>
                <View>
                <Text style={s.cardLabel}>Situação atual</Text>
                <Text style={s.cardVal}>
                    {ultimoPagamento?.mes ? `${ultimoPagamento.mes}/${ultimoPagamento.ano}` : 'Sem pagamentos'}
                </Text>
                </View>
                <View style={[s.badge, ultimoPagamento?.status === 'PAGO' ? s.bg : s.br]}>
                <Text style={[s.badgeTxt, ultimoPagamento?.status === 'PAGO' ? s.bgt : s.brt]}>
                    {ultimoPagamento?.status || 'PENDENTE'}
                </Text>
                </View>
            </View>
            {ultimoPagamento && (
                <Text style={{ fontSize: 28, fontWeight: '800', color: '#4caf50', marginTop: 12 }}>
                R$ {ultimoPagamento.valor}
                </Text>
            )}
            </View>

            <Text style={s.sec}>Meu plano</Text>
            <View style={s.infoCard}>
            <View style={s.infoRow}>
                <Text style={s.il}>Plano</Text>
                <Text style={s.iv}>{planoAluno === 'PERSONAL_FIGHT' ? 'Personal Fight' : 'Coletivo'}</Text>
            </View>
            <View style={s.infoRow}>
                <Text style={s.il}>Modalidade</Text>
                <Text style={s.iv}>{modalidadeAluno?.replace('_', ' ')}</Text>
            </View>
            <View style={[s.infoRow, { borderBottomWidth: 0 }]}>
                <Text style={s.il}>Mensalidade</Text>
                <Text style={[s.iv, { color: '#4caf50' }]}>
                {valorPlano ? `R$ ${valorPlano.valor.toFixed(2)}` : 'Consultar professor'}
                </Text>
            </View>
            </View>

            <Text style={s.sec}>Pagar via Pix</Text>
            <View style={s.pixCard}>
            <Text style={s.pixTitulo}>⚡ Pagamento instantâneo</Text>
            <Text style={s.pixSub}>Sem taxas · Confirmação imediata</Text>

            {chaveProfessor ? (
                <>
                <View style={s.pixChaveBox}>
                    <Text style={s.pixChaveLabel}>Chave Pix do professor</Text>
                    <Text style={s.pixChave}>{chaveProfessor}</Text>
                </View>
                <TouchableOpacity style={s.btnPix} onPress={() => copiarChavePix(chaveProfessor)}>
                    <Text style={s.btnPixTxt}>📋 Copiar chave Pix</Text>
                </TouchableOpacity>
                </>
            ) : (
                <View style={s.pixSemChave}>
                <Text style={s.pixSemChaveTxt}>Chave Pix não cadastrada ainda.</Text>
                <Text style={s.pixSemChaveSub}>Fale com o professor Jonathan.</Text>
                </View>
            )}
            </View>

            <Text style={s.sec}>Histórico</Text>
            {pagamentos.map(p => (
            <View key={p.id} style={s.row}>
                <Text style={s.il}>{p.mes}/{p.ano}</Text>
                <View style={s.rowRight}>
                <Text style={s.iv}>R$ {p.valor}</Text>
                <View style={[s.badge, p.status === 'PAGO' ? s.bg : s.br]}>
                    <Text style={[s.badgeTxt, p.status === 'PAGO' ? s.bgt : s.brt]}>{p.status}</Text>
                </View>
                </View>
            </View>
            ))}
            {pagamentos.length === 0 && (
            <Text style={{ color: '#8a9bb0', textAlign: 'center', marginTop: 10 }}>Nenhum pagamento encontrado</Text>
            )}
        </View>
        </ScrollView>
)}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#060d1a' },
    header: { padding: 20, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#1a2a4a' },
    logo: { fontSize: 13, fontWeight: '600', color: '#2196F3' },
    titulo: { fontSize: 18, fontWeight: '600', color: '#fff', marginTop: 6 },
    ac: { color: '#2196F3' },
    content: { padding: 16 },
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginTop: 16, marginBottom: 10 },
    card: { backgroundColor: '#112244', borderRadius: 14, borderWidth: 0.5, borderColor: '#1e3a6a', padding: 16 },
    cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardLabel: { fontSize: 11, color: '#8a9bb0' },
    cardVal: { fontSize: 16, fontWeight: '600', color: '#fff', marginTop: 3 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    bg: { backgroundColor: '#0f3a1f' }, br: { backgroundColor: '#3a0f0f' },
    badgeTxt: { fontSize: 11, fontWeight: '600' },
    bgt: { color: '#4caf50' }, brt: { color: '#ef5350' },
    pixCard: { backgroundColor: '#0d1b35', borderRadius: 14, padding: 16, borderWidth: 0.5, borderColor: '#1e3a6a' },
    pixTitulo: { fontSize: 15, fontWeight: '700', color: '#fff' },
    pixSub: { fontSize: 12, color: '#8a9bb0', marginTop: 3, marginBottom: 14 },
    pixChaveBox: { backgroundColor: '#060d1a', borderRadius: 10, padding: 14, marginBottom: 12, borderWidth: 0.5, borderColor: '#2a4a8a' },
    pixChaveLabel: { fontSize: 11, color: '#8a9bb0', marginBottom: 4 },
    pixChave: { fontSize: 15, color: '#fff', fontWeight: '500' },
    btnPix: { backgroundColor: '#4caf50', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnPixTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
    pixSemChave: { backgroundColor: '#060d1a', borderRadius: 10, padding: 14, alignItems: 'center' },
    pixSemChaveTxt: { fontSize: 13, color: '#8a9bb0' },
    pixSemChaveSub: { fontSize: 12, color: '#8a9bb0', marginTop: 4 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: '#1a2a4a' },
    rowRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    il: { fontSize: 13, color: '#8a9bb0' },
    iv: { fontSize: 13, color: '#fff', fontWeight: '500' }
})