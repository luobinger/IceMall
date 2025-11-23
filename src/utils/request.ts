import axios from 'axios'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import router from '../router'
import { handleError } from './errorHandler'

const service = axios.create({
    baseURL: '/api', // 匹配 mock 或 proxy
    timeout: 5000
})

service.interceptors.request.use(config => {
    NProgress.start()
    const token = localStorage.getItem('token')
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
}, error => {
    NProgress.done()
    handleError(error)
    return Promise.reject(error)
})

service.interceptors.response.use(response => {
    NProgress.done()
    const res = response.data
    // 假设后端返回格式 {code: 200, data: ..., message: ...}
    if (res.code !== 200) {
        ElMessage.error(res.message || 'Error')
        // 特定状态码处理，如 401 登出
        if (res.code === 401) {
            localStorage.clear()
            router.push('/login')
        }
        return Promise.reject(new Error(res.message || 'Error'))
    }
    return res.data
}, error => {
    NProgress.done()
    handleError(error)
    return Promise.reject(error)
})

export default service