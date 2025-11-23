import { MockMethod } from 'vite-plugin-mock'
export default [
  {
    url: '/api/user/login',
    method: 'post',
    response: ({ body }: any) => {
      if (body.username === 'admin') {
        return { code: 200, message: 'success', data: { token: 'admin-token', role: 'admin', username: 'Admin' } }
      }
      if (body.username === 'user') {
        return { code: 200, message: 'success', data: { token: 'user-token', role: 'user', username: 'User' } }
      }
      return { code: 400, message: '账号或密码错误' }
    }
  }
] as MockMethod[]