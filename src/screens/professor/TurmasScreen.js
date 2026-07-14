import { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform } from 'react-native'
import api from '../../services/api'
import { notificarReagendamento } from '../../services/notificacoes'

export default function TurmasScreen() {
    const [turmas, setTurmas] = useState([])
    const [loading, setLoading] = useState(true)
    const [modalReagend, setModalReagend] = useState(false)
    const [modalNovaTurma, setModalNovaTurma] = useState(false)
    const [turmaSelected, setTurmaSelected] = useState(null)
    const [novaData, setNovaData] = useState('')
    const [novoHorario, setNovoHorario] = useState('')
    const [observacao, setObservacao] = useState('')
    const [salvando, setSalvando] = useState(false)
    const [nomeTurma, setNomeTurma] = useState('')
    const [modalidade, setModalidade] = useState('MUAY_THAI')
    const [maxAlunos, setMaxAlunos] = useState('25')
    const [modalNovaAula, setModalNovaAula] = useState(false)
    const [turmaSelecionadaAula, setTurmaSelecionadaAula] = useState(null)
    const [diaSemana, setDiaSemana] = useState('SEGUNDA')
    const [horarioInicio, setHorarioInicio] = useState('')
    const [horarioFim, setHorarioFim] = useState('')
    const [aulaSelecionada, setAulaSelecionada] = useState(null)
    const [modalAlunos, setModalAlunos] = useState(false)
    const [turmaAlunos, setTurmaAlunos] = useState(null)
    const [tipoPlano, setTipoPlano] = useState('COLETIVO')
    const [modalEditarAula, setModalEditarAula] = useState(false)
    const [aulaEditando, setAulaEditando] = useState(null)
    const [editDiaSemana, setEditDiaSemana] = useState('SEGUNDA')
    const [editHorarioInicio, setEditHorarioInicio] = useState('')
    const [editHorarioFim, setEditHorarioFim] = useState('')
    const [presencasHoje, setPresencasHoje] = useState([])


    const dias = ['SEGUNDA','TERCA','QUARTA','QUINTA','SEXTA','SABADO','DOMINGO']
    const diasLabel = { SEGUNDA:'Seg', TERCA:'Ter', QUARTA:'Qua', QUINTA:'Qui', SEXTA:'Sex', SABADO:'Sáb', DOMINGO:'Dom' }
    const modalidades = ['MUAY_THAI','JIU_JITSU','CROSS_COMBAT']
    const modLabel = { MUAY_THAI:'Muay Thai', JIU_JITSU:'Jiu-Jitsu', CROSS_COMBAT:'Cross Combat' }

    useEffect(() => { carregar() }, [])

    async function carregar() {
        try {
        const res = await api.get('/turmas')
        setTurmas(res.data)
        } catch (e) {}
        setLoading(false)
    }

    function formatarHorario(texto) {
        const nums = texto.replace(/\D/g, '').slice(0, 4)
        if (nums.length <= 2) return nums
        return `${nums.slice(0,2)}:${nums.slice(2)}`
    }

    function formatarData(texto) {
        const nums = texto.replace(/\D/g, '').slice(0, 8)
        if (nums.length <= 2) return nums
        if (nums.length <= 4) return `${nums.slice(0,2)}/${nums.slice(2)}`
        return `${nums.slice(0,2)}/${nums.slice(2,4)}/${nums.slice(4)}`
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

    async function criarTurma() {
        if (!nomeTurma) { Alert.alert('Erro', 'Digite o nome da turma'); return }
        setSalvando(true)
        try {
        await api.post('/turmas', { nome: nomeTurma, modalidade, maxAlunos: parseInt(maxAlunos) || 25, tipoPlano })
        setModalNovaTurma(false)
        setNomeTurma('')
        setModalidade('MUAY_THAI')
        setMaxAlunos('25')
        await carregar()
        Alert.alert('✅ Sucesso!', 'Turma criada com sucesso!')
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível criar a turma')
        } finally {
        setSalvando(false)
        }
    }

    async function criarAula() {
        if (!horarioInicio || !horarioFim) { Alert.alert('Erro', 'Preencha os horários'); return }
        setSalvando(true)
        try {
        await api.post(`/turmas/${turmaSelecionadaAula.id}/aulas`, { diaSemana, horarioInicio, horarioFim })
        setModalNovaAula(false)
        setHorarioInicio('')
        setHorarioFim('')
        await carregar()
        Alert.alert('✅ Sucesso!', 'Aula adicionada!')
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível adicionar a aula')
        } finally {
        setSalvando(false)
        }
    }

    function abrirReagendar(turma) {
        setTurmaSelected(turma)
        setNovaData('')
        setNovoHorario('')
        setObservacao('')
        setAulaSelecionada(null)
        setModalReagend(true)
    }

    function abrirNovaAula(turma) {
        setTurmaSelecionadaAula(turma)
        setDiaSemana('SEGUNDA')
        setHorarioInicio('')
        setHorarioFim('')
        setModalNovaAula(true)
    }

    
    async function abrirAlunos(turma) {
    setTurmaAlunos(turma)
    try {
        const res = await api.get(`/presencas/turma/${turma.id}`)
        setPresencasHoje(res.data.map(p => p.alunoId))
    } catch (e) {}
    setModalAlunos(true)
    }

    async function marcarPresenca(alunoId, turmaId) {
        try {
            const res = await api.post('/presencas', { alunoId, turmaId })
            if (res.data.presente) {
            setPresencasHoje(prev => [...prev, alunoId])
            } else {
            setPresencasHoje(prev => prev.filter(id => id !== alunoId))
            }
        } catch (e) {
            Alert.alert('Erro', 'Não foi possível registrar presença')
        }
    }

    async function excluirTurma(turma) {
    Alert.alert(
        'Excluir turma',
        `Deseja excluir "${turma.nome}"?`,
        [
        { text: 'Cancelar', style: 'cancel' },
        {
            text: 'Excluir', style: 'destructive',
            onPress: async () => {
            try {
                await api.delete(`/turmas/${turma.id}`)
                await carregar()
                Alert.alert('✅ Excluída!', 'Turma removida com sucesso!')
            } catch (e) {
                Alert.alert('Erro', e.response?.data?.erro || 'Não foi possível excluir')
            }
            }
        }
        ]
    )
    }

    async function excluirAula(turmaId, aulaId) {
    Alert.alert('Excluir aula', 'Deseja remover esta aula?', [
        { text: 'Cancelar', style: 'cancel' },
        {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
            try {
            await api.delete(`/turmas/${turmaId}/aulas/${aulaId}`)
            await carregar()
            Alert.alert('✅', 'Aula removida!')
            } catch (e) {
            Alert.alert('Erro', 'Não foi possível remover')
            }
        }
        }
    ])
    }

    async function confirmarReagendamento() {
        if (!novaData || !novoHorario) { Alert.alert('Erro', 'Preencha a nova data e horário'); return }
        if (!aulaSelecionada && turmaSelected?.aulas?.length > 0) {
        Alert.alert('Erro', 'Selecione qual aula deseja reagendar')
        return
        }
        setSalvando(true)
        try {
        const aula = aulaSelecionada || turmaSelected?.aulas?.[0]
        const [dia, mes, ano] = novaData.split('/')
        const dataISO = `${ano}-${mes}-${dia}`
        if (aula) {
            await api.put(`/turmas/${turmaSelected.id}/aulas/${aula.id}/reagendar`, {
            novaData: dataISO,
            novoHorarioInicio: novoHorario,
            novoHorarioFim: novoHorario,
            observacao: observacao || `Aula de ${diasLabel[aula.diaSemana]} reagendada para ${novaData} às ${novoHorario}`
            })
        }
        await notificarReagendamento(turmaSelected.nome, novaData, novoHorario, observacao)
        setModalReagend(false)
        setAulaSelecionada(null)
        Alert.alert('✅ Sucesso!', 'Aula reagendada!\nTodos os alunos foram notificados.')
        } catch (e) {
        Alert.alert('Erro', 'Não foi possível reagendar')
        } finally {
        setSalvando(false)
        }
    }

    function abrirEditarAula(turmaId, aula) {
    setAulaEditando({ ...aula, turmaId })
    setEditDiaSemana(aula.diaSemana)
    setEditHorarioInicio(aula.horarioInicio)
    setEditHorarioFim(aula.horarioFim)
    setModalEditarAula(true)
    }

    async function salvarEdicaoAula() {
    if (!editHorarioInicio || !editHorarioFim) { Alert.alert('Erro', 'Preencha os horários'); return }
    setSalvando(true)
    try {
        await api.put(`/turmas/${aulaEditando.turmaId}/aulas/${aulaEditando.id}`, {
        diaSemana: editDiaSemana,
        horarioInicio: editHorarioInicio,
        horarioFim: editHorarioFim
        })
        setModalEditarAula(false)
        await carregar()
        Alert.alert('✅ Sucesso!', 'Aula atualizada!')
    } catch (e) {
        Alert.alert('Erro', 'Não foi possível atualizar')
    } finally {
        setSalvando(false)
    }
    }

    if (loading) return <View style={s.container}><ActivityIndicator color="#2196F3" /></View>

    return (
        <View style={{ flex: 1 }}>
        <ScrollView style={s.container}>
            <View style={s.header}>
            <View style={s.headerRow}>
                <View>
                <Text style={s.logo}>⚔ TURMAS</Text>
                <Text style={s.titulo}>Gerenciar <Text style={s.ac}>Turmas</Text></Text>
                </View>
                <TouchableOpacity style={s.btnNovo} onPress={() => setModalNovaTurma(true)}>
                <Text style={s.btnNovoTxt}>+ Nova</Text>
                </TouchableOpacity>
            </View>
            </View>
            <View style={s.content}>
            <Text style={s.sec}>{turmas.length} turmas cadastradas</Text>
            {turmas.map(t => (
                <View key={t.id} style={[s.card, { borderLeftColor: corModalidade(t.modalidade) }]}>
                <View style={s.cardHeader}>
                    <View>
                    <Text style={s.cardNome}>{t.nome}</Text>
                    <Text style={s.cardMod}>
                        {nomeModalidade(t.modalidade)} · {t.tipoPlano === 'PERSONAL_FIGHT' ? 'Personal Fight' : 'Coletivo'} · {t.alunos?.length || 0}/{t.maxAlunos}
                    </Text>
                    </View>
                    <View style={[s.modBadge, { backgroundColor: corModalidade(t.modalidade) + '22' }]}>
                    <Text style={[s.modBadgeTxt, { color: corModalidade(t.modalidade) }]}>{t.aulas?.length || 0} aulas</Text>
                    </View>
                </View>
                {t.aulas.map(a => (
                <View key={a.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <Text style={s.aulaItem}>
                    {diasLabel[a.diaSemana] || 'Especial'} · {a.horarioInicio} – {a.horarioFim}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={() => abrirEditarAula(t.id, a)} style={{ padding: 6 }}>
                        <Text style={{ color: '#2196F3', fontSize: 16 }}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => excluirAula(t.id, a.id)} style={{ padding: 6 }}>
                        <Text style={{ color: '#ef5350', fontSize: 16 }}>✕</Text>
                    </TouchableOpacity>
                    </View>
                </View>
                ))}
                <View style={s.botoesRow}>
                    <TouchableOpacity style={s.btnAdicionar} onPress={() => abrirNovaAula(t)}>
                    <Text style={s.btnAdicionarTxt}>+ Aula</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnAlunos} onPress={() => abrirAlunos(t)}>
                    <Text style={s.btnAlunosTxt}>👥 Alunos</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.reagBtn} onPress={() => abrirReagendar(t)}>
                    <Text style={s.reagBtnTxt}>📅</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnExcluir} onPress={() => excluirTurma(t)}>
                    <Text style={s.btnExcluirTxt}>🗑️</Text>
                    </TouchableOpacity>
                </View>
                </View>
            ))}
            {turmas.length === 0 && (
                <View style={s.vazio}>
                <Text style={s.vazioCabeca}>📋</Text>
                <Text style={s.vazioTxt}>Nenhuma turma cadastrada</Text>
                <Text style={s.vazioSub}>Toque em "+ Nova" para criar a primeira turma</Text>
                </View>
            )}
            </View>
        </ScrollView>

        {/* MODAL NOVA TURMA */}
        <Modal visible={modalNovaTurma} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Nova Turma</Text>
                    <Text style={s.label}>Nome da turma</Text>
                    <TextInput style={s.input} placeholder="Ex: Muay Thai — Turma B" placeholderTextColor="#8a9bb0" value={nomeTurma} onChangeText={setNomeTurma} />
                    <Text style={s.label}>Modalidade</Text>
                        <View style={s.opcoesRow}>
                        {modalidades.map(m => (
                            <TouchableOpacity key={m} style={[s.opcao, modalidade === m && { backgroundColor: corModalidade(m), borderColor: corModalidade(m) }]} onPress={() => setModalidade(m)}>
                            <Text style={[s.opcaoTxt, modalidade === m && { color: '#fff' }]}>{modLabel[m]}</Text>
                            </TouchableOpacity>
                        ))}
                        </View>

                        <Text style={s.label}>Tipo de plano</Text>
                        <View style={s.opcoesRow}>
                        <TouchableOpacity
                            style={[s.opcao, tipoPlano === 'COLETIVO' && { backgroundColor: '#2196F3', borderColor: '#2196F3' }]}
                            onPress={() => setTipoPlano('COLETIVO')}>
                            <Text style={[s.opcaoTxt, tipoPlano === 'COLETIVO' && { color: '#fff' }]}>👥 Coletivo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[s.opcao, tipoPlano === 'PERSONAL_FIGHT' && { backgroundColor: '#2196F3', borderColor: '#2196F3' }]}
                            onPress={() => setTipoPlano('PERSONAL_FIGHT')}>
                            <Text style={[s.opcaoTxt, tipoPlano === 'PERSONAL_FIGHT' && { color: '#fff' }]}>🥊 Personal Fight</Text>
                        </TouchableOpacity>
                        </View>
                    <Text style={s.label}>Máximo de alunos</Text>
                    <TextInput style={s.input} placeholder="25" placeholderTextColor="#8a9bb0" keyboardType="numeric" value={maxAlunos} onChangeText={setMaxAlunos} />
                    <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalNovaTurma(false)}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={criarTurma} disabled={salvando}>
                        {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Criar turma</Text>}
                    </TouchableOpacity>
                    </View>
                </View>
                </View>
            </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>

        {/* MODAL NOVA AULA */}
        <Modal visible={modalNovaAula} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Adicionar Aula</Text>
                    <Text style={s.modalSub}>{turmaSelecionadaAula?.nome}</Text>
                    <Text style={s.label}>Dia da semana</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        {dias.map(d => (
                        <TouchableOpacity key={d} style={[s.diaBtn, diaSemana === d && s.diaBtnAtivo]} onPress={() => setDiaSemana(d)}>
                            <Text style={[s.diaBtnTxt, diaSemana === d && s.diaBtnTxtAtivo]}>{diasLabel[d]}</Text>
                        </TouchableOpacity>
                        ))}
                    </View>
                    </ScrollView>
                    <Text style={s.label}>Horário de início</Text>
                    <TextInput style={s.input} placeholder="HH:MM" placeholderTextColor="#8a9bb0" keyboardType="numeric" maxLength={5} value={horarioInicio} onChangeText={t => setHorarioInicio(formatarHorario(t))} />
                    <Text style={s.label}>Horário de fim</Text>
                    <TextInput style={s.input} placeholder="HH:MM" placeholderTextColor="#8a9bb0" keyboardType="numeric" maxLength={5} value={horarioFim} onChangeText={t => setHorarioFim(formatarHorario(t))} />
                    <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalNovaAula(false)}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={criarAula} disabled={salvando}>
                        {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Adicionar</Text>}
                    </TouchableOpacity>
                    </View>
                </View>
                </View>
            </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>

        {/* MODAL REAGENDAR */}
        <Modal visible={modalReagend} transparent animationType="slide">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Reagendar Aula</Text>
                    <Text style={s.modalSub}>{turmaSelected?.nome}</Text>
                    <Text style={s.label}>Selecione a aula</Text>
                    <ScrollView style={{ maxHeight: 120, marginBottom: 14 }}>
                    {turmaSelected?.aulas?.map(a => (
                        <TouchableOpacity key={a.id} style={[s.aulaOpcao, aulaSelecionada?.id === a.id && s.aulaOpcaoAtiva]} onPress={() => setAulaSelecionada(a)}>
                        <Text style={[s.aulaOpcaoTxt, aulaSelecionada?.id === a.id && { color: '#fff' }]}>
                            {diasLabel[a.diaSemana] || 'Especial'} · {a.horarioInicio} – {a.horarioFim}
                        </Text>
                        </TouchableOpacity>
                    ))}
                    {(!turmaSelected?.aulas || turmaSelected.aulas.length === 0) && (
                        <Text style={{ color: '#8a9bb0', fontSize: 12, textAlign: 'center', padding: 10 }}>
                        Nenhuma aula cadastrada nesta turma
                        </Text>
                    )}
                    </ScrollView>
                    <Text style={s.label}>Nova data</Text>
                    <TextInput style={s.input} placeholder="DD/MM/AAAA" placeholderTextColor="#8a9bb0" value={novaData} onChangeText={t => setNovaData(formatarData(t))} keyboardType="numeric" maxLength={10} />
                    <Text style={s.label}>Novo horário</Text>
                    <TextInput style={s.input} placeholder="HH:MM" placeholderTextColor="#8a9bb0" value={novoHorario} onChangeText={t => setNovoHorario(formatarHorario(t))} keyboardType="numeric" maxLength={5} />
                    <Text style={s.label}>Mensagem (opcional)</Text>
                    <TextInput style={[s.input, { height: 60, textAlignVertical: 'top' }]} placeholder="Ex: Pessoal, tenho um compromisso..." placeholderTextColor="#8a9bb0" value={observacao} onChangeText={setObservacao} multiline />
                    <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalReagend(false)}>
                        <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={confirmarReagendamento} disabled={salvando}>
                        {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Confirmar</Text>}
                    </TouchableOpacity>
                    </View>
                </View>
                </View>
            </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>

        {/* MODAL ALUNOS DA TURMA */}
        <Modal visible={modalAlunos} transparent animationType="slide">
            <TouchableWithoutFeedback onPress={() => setModalAlunos(false)}>
            <View style={s.modalOverlay}>
                <TouchableWithoutFeedback>
                <View style={s.modalBox}>
                    <Text style={s.modalTitulo}>Alunos da Turma</Text>
                    <Text style={s.modalSub}>{turmaAlunos?.nome} · {turmaAlunos?.alunos?.length || 0}/{turmaAlunos?.maxAlunos} alunos</Text>
                    <ScrollView style={{ maxHeight: 300 }}>
                    {(!turmaAlunos?.alunos || turmaAlunos.alunos.length === 0) && (
                        <Text style={{ color: '#8a9bb0', textAlign: 'center', padding: 20 }}>
                        Nenhum aluno inscrito ainda
                        </Text>
                    )}
                    {turmaAlunos?.alunos?.map(a => {
                        const presente = presencasHoje.includes(a.alunoId)
                        return (
                            <TouchableOpacity
                            key={a.alunoId}
                            style={[s.alunoRow, { backgroundColor: presente ? '#0f3a1f' : 'transparent' }]}
                            onPress={() => marcarPresenca(a.alunoId, turmaAlunos.id)}>
                            <View style={s.alunoAvatar}>
                                <Text style={s.alunoAvatarTxt}>
                                {a.aluno?.usuario?.nome?.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()}
                                </Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={s.alunoNome}>{a.aluno?.usuario?.nome}</Text>
                                <Text style={s.alunoInfo}>{a.aluno?.plano === 'PERSONAL_FIGHT' ? 'Personal Fight' : 'Coletivo'}</Text>
                            </View>
                            <Text style={{ fontSize: 20 }}>{presente ? '✅' : '⬜'}</Text>
                            </TouchableOpacity>
                        )
                    })}
                    </ScrollView>
                    <TouchableOpacity style={[s.btnCancelar, { marginTop: 16 }]} onPress={() => setModalAlunos(false)}>
                    <Text style={s.btnCancelarTxt}>Fechar</Text>
                    </TouchableOpacity>
                </View>
                </TouchableWithoutFeedback>
            </View>
            </TouchableWithoutFeedback>
        </Modal>

        <Modal visible={modalEditarAula} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={s.modalOverlay}>
                <View style={s.modalBox}>
                <Text style={s.modalTitulo}>Editar Aula</Text>
                <Text style={s.label}>Dia da semana</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                    {dias.map(d => (
                        <TouchableOpacity key={d} style={[s.diaBtn, editDiaSemana === d && s.diaBtnAtivo]} onPress={() => setEditDiaSemana(d)}>
                        <Text style={[s.diaBtnTxt, editDiaSemana === d && s.diaBtnTxtAtivo]}>{diasLabel[d]}</Text>
                        </TouchableOpacity>
                    ))}
                    </View>
                </ScrollView>
                <Text style={s.label}>Horário de início</Text>
                <TextInput style={s.input} placeholder="HH:MM" placeholderTextColor="#8a9bb0" keyboardType="numeric" maxLength={5} value={editHorarioInicio} onChangeText={t => setEditHorarioInicio(formatarHorario(t))} />
                <Text style={s.label}>Horário de fim</Text>
                <TextInput style={s.input} placeholder="HH:MM" placeholderTextColor="#8a9bb0" keyboardType="numeric" maxLength={5} value={editHorarioFim} onChangeText={t => setEditHorarioFim(formatarHorario(t))} />
                <View style={s.modalBtns}>
                    <TouchableOpacity style={s.btnCancelar} onPress={() => setModalEditarAula(false)}>
                    <Text style={s.btnCancelarTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.btnConfirmar} onPress={salvarEdicaoAula} disabled={salvando}>
                    {salvando ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnConfirmarTxt}>Salvar</Text>}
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
    card: { backgroundColor: '#0d1b35', borderRadius: 12, borderLeftWidth: 4, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: '#1e3a6a' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
    cardNome: { fontSize: 15, fontWeight: '600', color: '#fff' },
    cardMod: { fontSize: 12, color: '#8a9bb0', marginTop: 3 },
    modBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    modBadgeTxt: { fontSize: 11, fontWeight: '600' },
    aulasBox: { backgroundColor: '#060d1a', borderRadius: 8, padding: 10, marginBottom: 10 },
    aulaItem: { fontSize: 12, color: '#8a9bb0', marginBottom: 4 },
    botoesRow: { flexDirection: 'row', gap: 8 },
    btnAdicionar: { flex: 1, backgroundColor: '#0d2a4a', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#2196F3' },
    btnAdicionarTxt: { fontSize: 12, fontWeight: '600', color: '#2196F3' },
    btnAlunos: { flex: 1, backgroundColor: '#0d2a4a', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#4caf50' },
    btnAlunosTxt: { fontSize: 12, fontWeight: '600', color: '#4caf50' },
    reagBtn: { backgroundColor: '#1a2a4a', borderRadius: 10, padding: 10, alignItems: 'center', paddingHorizontal: 14 },
    reagBtnTxt: { fontSize: 16 },
    vazio: { alignItems: 'center', paddingTop: 60 },
    vazioCabeca: { fontSize: 48, marginBottom: 12 },
    vazioTxt: { fontSize: 15, color: '#fff', fontWeight: '600' },
    vazioSub: { fontSize: 13, color: '#8a9bb0', marginTop: 6, textAlign: 'center' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#112244', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, borderTopWidth: 1, borderColor: '#1e3a6a' },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },
    modalSub: { fontSize: 13, color: '#2196F3', marginBottom: 16 },
    label: { fontSize: 12, color: '#8a9bb0', marginBottom: 6 },
    input: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 14, fontSize: 15, color: '#fff', borderWidth: 0.5, borderColor: '#2a4a8a', marginBottom: 14 },
    opcoesRow: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
    opcao: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#2a4a8a', backgroundColor: '#0d1b35' },
    opcaoTxt: { fontSize: 12, fontWeight: '600', color: '#8a9bb0' },
    diaBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#2a4a8a', backgroundColor: '#0d1b35' },
    diaBtnAtivo: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    diaBtnTxt: { fontSize: 12, fontWeight: '600', color: '#8a9bb0' },
    diaBtnTxtAtivo: { color: '#fff' },
    modalBtns: { flexDirection: 'row', gap: 10, marginTop: 4 },
    btnCancelar: { flex: 1, backgroundColor: '#0d1b35', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2a4a8a' },
    btnCancelarTxt: { fontSize: 14, fontWeight: '600', color: '#8a9bb0' },
    btnConfirmar: { flex: 1, backgroundColor: '#2196F3', borderRadius: 12, padding: 14, alignItems: 'center' },
    btnConfirmarTxt: { fontSize: 14, fontWeight: '600', color: '#fff' },
    aulaOpcao: { backgroundColor: '#0d1b35', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 0.5, borderColor: '#2a4a8a' },
    aulaOpcaoAtiva: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
    aulaOpcaoTxt: { fontSize: 13, color: '#8a9bb0', fontWeight: '500' },
    alunoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: '#1a2a4a' },
    alunoAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1a3a6a', alignItems: 'center', justifyContent: 'center' },
    alunoAvatarTxt: { fontSize: 12, fontWeight: '600', color: '#2196F3' },
    alunoNome: { fontSize: 13, fontWeight: '500', color: '#fff' },
    alunoInfo: { fontSize: 11, color: '#8a9bb0', marginTop: 2 },
    btnExcluir: { backgroundColor: '#3a0f0f', borderRadius: 10, padding: 10, alignItems: 'center', paddingHorizontal: 14 },
    btnExcluirTxt: { fontSize: 16 }
})