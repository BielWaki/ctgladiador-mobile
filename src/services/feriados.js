import axios from 'axios'

const BRASIL_API = axios.create({
    baseURL: 'https://brasilapi.com.br/api'
    })

    export async function buscarFeriados(ano) {
    try {
        const res = await BRASIL_API.get(`/feriados/v1/${ano}`)
        return res.data
    } catch (e) {
        console.log('Erro ao buscar feriados:', e)
        return []
    }
    }

    export function isFeriado(data, feriados) {
    const dataStr = data.toISOString().split('T')[0]
    return feriados.find(f => f.date === dataStr) || null
    }

    export function feriadosDoMes(mes, ano, feriados) {
    return feriados.filter(f => {
        const [fAno, fMes] = f.date.split('-').map(Number)
        return fAno === ano && fMes === mes
    })
}