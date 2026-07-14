import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { navigationRef } from './navigationRef'


const api = axios.create({
    baseURL: 'http://192.168.0.12:3000'
})

api.interceptors.request.use(async config => {
    const token = await AsyncStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

api.interceptors.response.use(
    response => response,
    async error => {
        if (error.response?.status === 401) {
        await AsyncStorage.clear()
        navigationRef.current?.reset({
            index: 0,
            routes: [{ name: 'Login' }]
        })
        }
        return Promise.reject(error)
    }
)
export default api