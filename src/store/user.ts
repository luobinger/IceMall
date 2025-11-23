import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loginApi } from '../api/user'
import type { LoginCredentials, UserInfo } from '../types/user'

export const useUserStore = defineStore('user', () => {
    const token = ref<string>(localStorage.getItem('token') || '')
    const role = ref<string>(localStorage.getItem('role') || '')
    const userInfo = ref<UserInfo>(JSON.parse(localStorage.getItem('userInfo') || '{}'))
    
    async function login(form: LoginCredentials) {
        // 使用新的登录API
        const res: any = await loginApi(form)
        
        if (res.code === 200) {
            token.value = res.data.token
            role.value = res.data.role
            userInfo.value = res.data
            
            localStorage.setItem('token', res.data.token)
            localStorage.setItem('role', res.data.role)
            localStorage.setItem('userInfo', JSON.stringify(res.data))
        } else {
            throw new Error(res.message)
        }
    }
    
    function logout() {
        token.value = ''
        role.value = ''
        userInfo.value = {} as UserInfo
        localStorage.clear()
    }
    
    return { token, role, userInfo, login, logout }
}, {
    persist: true
})