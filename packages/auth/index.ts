// 定义常量
const TOKEN_KEY = 'unified_auth_token'

// 保存token到localStorage
export const saveToken = (token: string) => {
  localStorage.setItem(TOKEN_KEY, token)
}

// 获取token
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY)
}

// 清除token
export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY)
}

// 检查是否已登录
export const isAuthenticated = () => {
  return !!getToken()
}

// 重定向到认证中心
export const redirectToAuthCenter = (
  returnUrl: string,
  options: {
    centerUrl: string
    isLogout?: boolean
    systemId?: string
  }
) => {
  const encodedReturnUrl = encodeURIComponent(returnUrl || window.location.href)
  window.location.href =
    `${options.centerUrl}/?redirect=${encodedReturnUrl}` +
    (options.isLogout ? '&isLogout=true' : '') +
    (options.systemId ? `&systemId=${options.systemId}` : '')
}
