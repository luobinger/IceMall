// mock/user.ts
import { MockMethod } from 'vite-plugin-mock'
const tokens: any = {
  admin: {
    token: 'admin-token-123',
    role: 'admin',
    userInfo: {
      id: 1,
      username: 'Admin',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      email: 'admin@amazon.com',
      mobile: '13800138000'
    }
  },
  user: {
    token: 'user-token-456',
    role: 'user',
    userInfo: {
      id: 2,
      username: 'User',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      email: 'user@amazon.com',
      mobile: '13900139000'
    }
  }
}
export default [
  {
    url: '/api/user/login',
    method: 'post',
    response: ({ body }: any) => {
      const { username } = body
      if (tokens[username]) {
        return {
          code: 200,
          message: '登录成功',
          data: {
            token: tokens[username].token,
            role: tokens[username].role,
            ...tokens[username].userInfo
          }
        }
      }
      return { code: 400, message: '账号或密码错误 (admin/user)' }
    }
  },
  {
    url: '/api/user/info',
    method: 'get',
    response: ({ headers }: any) => {
      const token = headers.authorization?.replace('Bearer ', '')
      // 简单模拟：根据 token 判断返回哪个用户信息
      if (token === 'admin-token-123') return { code: 200, data: tokens.admin.userInfo }
      if (token === 'user-token-456') return { code: 200, data: tokens.user.userInfo }
      return { code: 401, message: 'Token 失效' }
    }
  },
  {
    url: '/api/user/logout',
    method: 'post',
    response: () => {
      return { code: 200, message: '退出成功', data: null }
    }
  }
] as MockMethod[]