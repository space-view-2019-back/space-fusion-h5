import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios'
import qs from 'qs'

import { ElMessage } from 'element-plus'

import { clearToken, getToken, redirectToAuthCenter } from '@monorepo/auth'
import { isIPAddress } from '@monorepo/utils'

import { useAppStore } from '../store'

// 扩展 AxiosRequestConfig 接口，添加自定义配置
interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  responseRaw?: boolean // 是否返回原始响应，不进行统一处理
}

// 创建 axios 实例
// @ts-check
const env: Record<string, string> = (import.meta as any).env
const baseURL =
  env.PROD && isIPAddress() ? env.VITE_APP_API_SM_URL : env.VITE_APP_API_URL
const service: AxiosInstance = axios.create({
  baseURL: baseURL,
  timeout: 50000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' },
})

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = getToken()
    if (accessToken) {
      config.headers.Authorization = accessToken
    }
    return config
  },
  (error: any) => {
    return Promise.reject(error)
  }
)

const centerUrl = env.PROD ? window.location.origin : env.VITE_AUTH_CENTER_URL

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    // 检查是否配置了 responseRaw: true，如果是则直接返回原始响应
    const url = response.config.url?.split('?')[0] || ''
    // @ts-ignore - 访问自定义配置属性
    if (response.config.responseRaw) {
      return response
    }

    const { code, msg } = response.data
    if (code === 404) {
      ElMessage.error('资源不存在')
    } else if (code === 403) {
      ElMessage.error('权限不足，请联系管理员')
    } else if (code === 503) {
      ElMessage.error('服务器繁忙，请稍后再试')
    } else if (code === 20011) {
      // 需要重新登录
      clearToken()
      const appStore = useAppStore()
      redirectToAuthCenter(window.location.href, {
        centerUrl,
        isLogout: true,
        systemId: appStore.systemId,
      })
    } else if (code !== 200) {
      ElMessage.error('请求失败，' + (msg ? msg : `状态码：${code}`))
    }
    return response.data
  },
  (error: any) => {
    // 非200状态码，走这里，不做处理
    // ElMessage.error('token失效，请重新登录')

    // clearToken()
    // const systemId = useAppStore().systemId
    // redirectToAuthCenter(window.location.href, {
    //   centerUrl: import.meta.env.VITE_AUTH_CENTER_URL,
    //   isLogout: true,
    //   systemId: systemId,
    // })

    return Promise.reject(error.message)
  }
)

// 导出 axios 实例
// export default service

// EventSource 事件类型接口
interface EventSourceOptions {
  url: string
  onMessage?: (event: MessageEvent) => void
  onOpen?: (event: Event) => void
  onError?: (event: Event) => void
  withCredentials?: boolean
  headers?: Record<string, string>
}

// EventSource 返回类型接口
interface EventSourceInstance {
  eventSource: EventSource
  close: () => void
}

export default {
  service,
  /**
   * get方法，对应get请求
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的配置]
   */
  get<T>(
    url: string,
    params?: any,
    config?: CustomAxiosRequestConfig
  ): Promise<ResponseData<T>> {
    return new Promise((resolve, reject) => {
      service
        .get(url, {
          params,
          ...config,
        })
        .then((res) => {
          resolve(res as unknown as ResponseData<T>)
        })
        .catch((err: AxiosError) => {
          reject(err)
        })
    })
  },
  /**
   * post方法，content-type为application/x-www-form-urlencoded
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  post<T>(
    url: string,
    params: any,
    config: CustomAxiosRequestConfig = {
      headers: {
        'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
    }
  ): Promise<ResponseData<T>> {
    return new Promise((resolve, reject) => {
      service
        .post(
          url,
          qs.stringify(params, {
            arrayFormat: 'repeat',
          }),
          config
        )
        .then((res) => {
          resolve(res as unknown as ResponseData<T>)
        })
        .catch((err: AxiosError) => {
          reject(err)
        })
    })
  },
  /**
   * post方法,content-type为application/json
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  postJson<T>(
    url: string,
    params: any,
    config: CustomAxiosRequestConfig = {
      headers: { 'content-type': 'application/json;charset=UTF-8' },
    }
  ): Promise<ResponseData<T>> {
    return new Promise((resolve, reject) => {
      service
        .post(url, params, config)
        .then((res) => {
          resolve(res as unknown as ResponseData<T>)
        })
        .catch((err: AxiosError) => {
          reject(err)
        })
    })
  },
  /**
   * put方法,content-type为application/json
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  put<T>(
    url: string,
    params: any,
    config: CustomAxiosRequestConfig = {
      headers: { 'content-type': 'application/json;charset=UTF-8' },
    }
  ): Promise<ResponseData<T>> {
    return new Promise((resolve, reject) => {
      service
        .put(url, params, {
          ...config,
        })
        .then((res) => {
          resolve(res as unknown as ResponseData<T>)
        })
        .catch((err: AxiosError) => {
          reject(err)
        })
    })
  },
  /**
   * post方法,content-type为multipart/form-data
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  postFile<T>(
    url: string,
    params: any,
    cancelCallback?: (cancel: () => void) => void,
    config: CustomAxiosRequestConfig = {
      headers: { 'content-type': 'multipart/form-data' },
    }
  ): Promise<T> {
    const source = axios.CancelToken.source()

    if (cancelCallback) {
      cancelCallback(() => {
        source.cancel('请求被用户取消')
        console.log('执行了取消请求')
      })
    }

    return new Promise((resolve, reject) => {
      service
        .post(url, params, { ...config, cancelToken: source.token })
        .then((res) => {
          resolve(res as unknown as T)
        })
        .catch((err: AxiosError) => {
          reject(err)
        })
    })
  },
  /**
   * 创建 EventSource 连接
   * @param {Object} options [EventSource配置项]
   * @returns {Object} [EventSource实例和关闭方法]
   */
  createEventSource({
    url,
    data = {},
    onMessage,
    onOpen,
    onError,
  }: EventSourceOptions & { data: any }) {
    // 创建一个 AbortController 用于取消请求
    const controller = new AbortController()
    let buffer = ''
    let incompleteLine = ''

    // 使用 service 实例发送 POST 请求
    service({
      method: 'POST',
      url,
      data,
      timeout: 1000 * 60 * 30, // 30分钟
      headers: {
        Accept: 'text/event-stream',
        'Cache-Control': 'no-cache',
        'X-Requested-With': 'XMLHttpRequest',
      },
      signal: controller.signal,

      onDownloadProgress: (progressEvent: any) => {
        // 请求结束时 currentTarget 可能为 null，优先用 target
        const xhr =
          progressEvent?.event?.target ?? progressEvent?.event?.currentTarget
        const responseText = xhr?.response || ''
        if (!responseText || responseText === buffer) return

        const newText = responseText.substring(buffer.length)
        buffer = responseText

        const lines = (incompleteLine + newText).split('\n')
        incompleteLine = '' // 重置

        lines.forEach((line: string, index: number) => {
          // 如果是最后一行且可能未完成，则缓存
          if (index === lines.length - 1 && !line.trim().endsWith('}')) {
            incompleteLine = line
            return
          }

          if (!line.trim()) return

          try {
            if (line.startsWith('data:')) {
              const jsonStr = line.substring(5).trim()

              const responseData = JSON.parse(jsonStr)

              if (responseData.data && typeof responseData.data === 'string') {
                try {
                  const nestedData = JSON.parse(responseData.data)
                  responseData.parsedData = nestedData
                } catch (e) {
                  console.warn('无法解析嵌套 JSON 数据', e)
                }
              }

              const messageEvent = {
                data: responseData,
                type: 'message',
                lastEventId: '',
                origin: window.location.origin,
                ports: [],
              }

              if (onMessage) {
                // @ts-ignore
                onMessage(messageEvent)
              }
            } else if (line.includes(':')) {
              const [field, value] = line.split(':', 2)
              console.log(`SSE ${field} 字段:`, value.trim())
            }
          } catch (error) {
            console.error('解析 SSE 数据出错:', error, line)
          }
        })
      },
    })
      .then(() => {
        // 连接成功建立
        // @ts-ignore
        if (onOpen) onOpen()
      })
      .catch((error) => {
        // 处理错误
        if (onError) onError(error)
      })

    // 返回一个控制接口
    return {
      close: () => {
        controller.abort()
      },
    }
  },
}
