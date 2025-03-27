// 定义常量
const TOKEN_KEY = 'unified_auth_token'
const AUTH_STATUS_CHANNEL = 'auth_status_channel'
const AUTH_STATUS_KEY = 'auth_status_update'

// 创建跨标签页通信的广播通道
let authChannel: BroadcastChannel | null = null
try {
  authChannel = new BroadcastChannel(AUTH_STATUS_CHANNEL)
} catch (e) {
  console.warn('BroadcastChannel not supported. Fallback to localStorage.')
  // 回退机制，部分浏览器不支持BroadcastChannel
}

// 保存token到localStorage
export const saveToken = (token: string) => {
  localStorage.setItem(TOKEN_KEY, token)
}

// 获取token
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY)
}

// 清除token并广播退出状态
export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY)
}

// 检查是否已登录
export const isAuthenticated = () => {
  return !!getToken()
}

export const assignList = [
  {
    id: '1893907018303377409',
    name: 'OA系统',
    svg: '<svg width="58" height="58" viewBox="0 0 58 58" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path fill-rule="evenodd" clip-rule="evenodd" d="M35.0909 23.136L35.0941 23.1393L22.5564 37.056L6.44531 19.3225V11.673C6.44556 11.4761 6.5018 11.2834 6.60749 11.1173C6.71317 10.9512 6.86393 10.8186 7.04215 10.735C7.22038 10.6513 7.41871 10.6202 7.614 10.645C7.80929 10.6699 7.99347 10.7499 8.14503 10.8755L26.0203 25.7187C26.8579 26.4141 27.9122 26.7948 29.0009 26.7948C30.0895 26.7948 31.1439 26.4141 31.9814 25.7187L35.0909 23.1377V23.136Z" fill="url(#paint0_linear_12597_84577)"/>\n<path d="M41.8898 17.4918L35.0909 23.1372L35.0941 23.1388L26.0912 31.0912C25.3491 31.7464 24.3973 32.1145 23.4075 32.1293C22.4177 32.1441 21.4553 31.8045 20.694 31.1718L6.44531 19.3221V42.0548C6.4451 42.6678 6.56568 43.2749 6.80017 43.8412C7.03465 44.4076 7.37844 44.9222 7.81189 45.3557C8.24534 45.7891 8.75995 46.1329 9.32632 46.3674C9.89269 46.6019 10.4997 46.7225 11.1127 46.7222H41.8898L45.112 32.1062L41.8898 17.4902V17.4918Z" fill="url(#paint1_radial_12597_84577)"/>\n<path fill-rule="evenodd" clip-rule="evenodd" d="M41.8887 17.4972V46.7227H46.888C49.4657 46.7227 51.5553 44.6331 51.5553 42.0569V11.6714C51.5548 11.4747 51.4983 11.2821 51.3925 11.1163C51.2867 10.9504 51.1359 10.8181 50.9578 10.7346C50.7796 10.6512 50.5814 10.6202 50.3862 10.6451C50.1911 10.67 50.0071 10.7499 49.8556 10.8755L41.8887 17.4972Z" fill="url(#paint2_linear_12597_84577)"/>\n<defs>\n<linearGradient id="paint0_linear_12597_84577" x1="23.3733" y1="37.3009" x2="8.24331" y2="-15.2551" gradientUnits="userSpaceOnUse">\n<stop stop-color="#E3D9FF"/>\n<stop offset="1" stop-color="#7341FF"/>\n</linearGradient>\n<radialGradient id="paint1_radial_12597_84577" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(44.9428 21.0685) scale(45.0921 42.5027)">\n<stop offset="0.556" stop-color="#6D4AFF"/>\n<stop offset="0.994" stop-color="#AA8EFF"/>\n</radialGradient>\n<linearGradient id="paint2_linear_12597_84577" x1="66.1439" y1="70.1193" x2="31.3439" y2="-4.95367" gradientUnits="userSpaceOnUse">\n<stop offset="0.271" stop-color="#E3D9FF"/>\n<stop offset="1" stop-color="#7341FF"/>\n</linearGradient>\n</defs>\n</svg>',
    status: 1,
    pushTime: '2025-03-04 14:38:08',
    relatedType: 0,
    description:
      'OA（办公自动化）系统是一个集成的管理平台，旨在提高组织内部的信息流转效率和办公事务的自动化水平',
    url: '/documentManage',
    devUrl: 'localhost:5173/oa',
    prodUrl: '/xxx',
  },
]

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
