import { ElMessage } from 'element-plus'
import { useUserStore } from '../store/user'
import router from '../router'

/**
 * 统一错误处理函数
 * @param error 错误对象
 */
export const handleError = (error: any) => {
  // 网络错误
  if (!error.response) {
    ElMessage.error('网络连接异常，请检查网络设置' as any)
    return
  }

  const { status, data } = error.response
  const message = data?.message || error.message || '操作失败'

  // 根据状态码处理不同错误
  switch (status) {
    case 401:
      // 未授权，清除用户信息并跳转到登录页
      useUserStore().logout()
      ElMessage.error('登录已过期，请重新登录' as any)
      router.push('/login')
      break
    case 403:
      ElMessage.error('权限不足，无法执行此操作' as any)
      break
    case 404:
      ElMessage.error('请求的资源不存在' as any)
      break
    case 500:
      ElMessage.error('服务器内部错误，请稍后重试' as any)
      break
    default:
      ElMessage.error(message as any)
  }
}

/**
 * 表单验证错误处理
 * @param errors 错误对象
 */
export const handleFormErrors = (errors: Record<string, string>) => {
  Object.values(errors).forEach(error => {
    ElMessage.warning(error as any)
  })
}