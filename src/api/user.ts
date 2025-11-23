import type { LoginCredentials, LoginResponse } from '../types/user'
// @ts-ignore
import Mock from 'mockjs'

// 模拟用户数据
const mockUsers: Record<string, any> = {
  admin: {
    token: 'admin-token-123',
    role: 'admin',
    userInfo: {
      id: 1,
      username: 'Admin',
      avatar: 'https://dummyimage.com/100x100/232f3e/ffffff&text=Admin',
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
      avatar: 'https://dummyimage.com/100x100/f08804/ffffff&text=User',
      email: 'user@amazon.com',
      mobile: '13900139000'
    }
  }
};

// 模拟验证码
let lastCaptcha = '';
export const getCaptcha = () => {
  // 这里返回一个伪图片地址，实际项目应由后端生成验证码图片
  lastCaptcha = Mock.mock('@string("number", 4)');
  return `https://dummyimage.com/100x40/cccccc/000&text=${lastCaptcha}`;
};

// 图片验证码校验函数（注释掉，供后续开发使用）
/*
export const validateCaptcha = (userCaptcha: string) => {
  // 实际项目中应调用后端接口进行验证码校验
  // 示例代码：
  // return axios.post('/api/validate-captcha', { captcha: userCaptcha })
  //   .then(response => response.data.valid);
  
  // 当前为模拟实现
  return Promise.resolve(userCaptcha === lastCaptcha);
};
*/

// 注册接口
export const register = (data: any) => {
  const { username, email, password, confirmPassword, captcha } = data;
  if (!username || !email || !password || !confirmPassword || !captcha) {
    return Promise.reject(new Error('请填写所有字段'));
  }
  if (password !== confirmPassword) {
    return Promise.reject(new Error('两次密码输入不一致'));
  }
  // 修改验证码验证逻辑：只要有输入就默认验证成功，不进行实际校验
  // if (captcha !== lastCaptcha) {
  //   return Promise.reject(new Error('验证码错误'));
  // }
  if (!captcha.trim()) {
    return Promise.reject(new Error('请输入验证码'));
  }
  // 验证码只要有输入就默认验证成功
  if (mockUsers[username]) {
    return Promise.reject(new Error('用户名已存在'));
  }
  mockUsers[username] = {
    token: `${username}-token-${Date.now()}`,
    role: 'user',
    userInfo: {
      id: Object.keys(mockUsers).length + 1,
      username,
      avatar: 'https://dummyimage.com/100x100/cccccc/ffffff&text=' + username,
      email,
      mobile: ''
    }
  };
  return Promise.resolve({
    code: 200,
    message: '注册成功',
    data: {
      token: mockUsers[username].token,
      ...mockUsers[username].userInfo
    }
  });
};


export const loginApi = (data: LoginCredentials): Promise<LoginResponse> => {
  const { username } = data
  if (mockUsers[username]) {
    return Promise.resolve({
      code: 200,
      message: '登录成功',
      data: {
        token: mockUsers[username].token,
        role: mockUsers[username].role,
        ...mockUsers[username].userInfo
      }
    })
  }
  return Promise.resolve({
    code: 400,
    message: '账号或密码错误 (admin/user)'
  } as LoginResponse)
}

export const getUserInfoApi = () => {
  // 在实际应用中，这里会根据token获取用户信息
  // 但在Mock环境中，我们可以直接返回成功
  return Promise.resolve({
    code: 200,
    data: {}
  })
}

export const logoutApi = () => {
  // 模拟退出登录
  return Promise.resolve({
    code: 200,
    message: '退出成功',
    data: null
  })
}

// 模拟更新个人信息接口
export const updateProfileApi = () => {
  // 模拟更新个人信息
  return Promise.resolve({
    code: 200,
    message: '更新成功'
  })
}