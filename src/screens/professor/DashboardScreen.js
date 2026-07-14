import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import api from '../../services/api'

export default function DashboardScreen() {
    const [dados, setDados] = useState(null)
    const [loading, setLoading] = useState(true)
    const [historicoAnual, setHistoricoAnual] = useState([])


    useEffect(() => {
    async function carregar() {
        try {
        const [resDash, ...resHistorico] = await Promise.all([
            api.get('/pagamentos/dashboard'),
            ...Array.from({length: 12}, (_, i) => 
            api.get(`/pagamentos/dashboard?mes=${i+1}&ano=${ano}`).catch(() => ({ data: { receitaMes: 0 } }))
            )
        ])
        setDados(resDash.data)
        setHistoricoAnual(resHistorico.map((r, i) => ({ mes: i+1, receita: r.data.receitaMes })))
        } catch(e) {}
        setLoading(false)
    }
    carregar()
    }, [])

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>
    const ano = new Date().getFullYear()


        return (
        <ScrollView style={s.container}>
            <View style={s.header}>
            <Text style={s.logo}>⚔ PAINEL PROFESSOR</Text>
            <Text style={s.titulo}>Dashboard <Text style={s.ac}>{dados?.mes}/{dados?.ano}</Text></Text>
            </View>
            <View style={s.content}>
            <Text style={s.sec}>Resumo do mês</Text>
            <View style={s.grid}>
                <View style={s.mc}><Text style={[s.mv, { color: '#2196F3' }]}>{dados?.totalAlunos}</Text><Text style={s.ml}>Alunos ativos</Text></View>
                <View style={s.mc}><Text style={[s.mv, { color: '#4caf50' }]}>R${dados?.receitaMes}</Text><Text style={s.ml}>Receita mês</Text></View>
            </View>
            <View style={s.grid}>
                <View style={s.mc}><Text style={[s.mv, { color: '#ef5350' }]}>{dados?.inadimplentes}</Text><Text style={s.ml}>Inadimplentes</Text></View>
                <View style={s.mc}><Text style={[s.mv, { color: '#2196F3' }]}>{dados?.pagos}</Text><Text style={s.ml}>Pagaram</Text></View>
            </View>

            <Text style={s.sec}>Recebimentos</Text>
            <View style={s.card}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ fontSize: 13, color: '#8a9bb0' }}>{dados?.pagos} de {dados?.totalAlunos} pagaram</Text>
                <Text style={{ fontSize: 13, color: '#4caf50', fontWeight: '600' }}>
                    {dados?.totalAlunos > 0 ? Math.round((dados.pagos / dados.totalAlunos) * 100) : 0}%
                </Text>
                </View>
                <View style={s.progressBg}>
                <View style={[s.progressFill, { width: `${dados?.totalAlunos > 0 ? Math.round((dados.pagos / dados.totalAlunos) * 100) : 0}%` }]} />
                </View>
                <Text style={{ fontSize: 12, color: '#8a9bb0', marginTop: 4 }}>R$ {dados?.pendenteMes} pendente</Text>
            </View>

            <Text style={s.sec}>Receita anual {ano}</Text>
            <View style={{ backgroundColor: '#0d1b35', borderRadius: 12, padding: 16, borderWidth: 0.5, borderColor: '#1e3a6a' }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 80, gap: 4 }}>
                {historicoAnual.map((h, i) => {
                    const maxVal = Math.max(...historicoAnual.map(x => x.receita), 1)
                    const altura = Math.round((h.receita / maxVal) * 72)
                    const mesAtual = new Date().getMonth() + 1
                    return (
                    <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                        <View style={{ height: altura || 4, backgroundColor: h.mes === mesAtual ? '#2196F3' : '#1e3a6a', borderRadius: 3, width: '100%' }} />
                        <Text style={{ fontSize: 8, color: '#8a9bb0', marginTop: 4 }}>
                        {['J','F','M','A','M','J','J','A','S','O','N','D'][i]}
                        </Text>
                    </View>
                    )
                })}
                </View>
            </View>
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
    sec: { fontSize: 11, color: '#8a9bb0', textTransform: 'uppercase', letterSpacing: 1, marginTop: 16, marginBottom: 10 },
    grid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
    mc: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 12, borderWidth: 0.5, borderColor: '#1e3a6a', padding: 14, alignItems: 'center' },
    mv: { fontSize: 22, fontWeight: '700' },
    ml: { fontSize: 11, color: '#8a9bb0', marginTop: 3 },
    card: { backgroundColor: '#112244', borderRadius: 14, borderWidth: 0.5, borderColor: '#1e3a6a', padding: 16 },
    progressBg: { height: 7, backgroundColor: '#1a2a4a', borderRadius: 4 },
    progressFill: { height: 7, backgroundColor: '#4caf50', borderRadius: 4 }
})