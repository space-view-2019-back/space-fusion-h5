import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios'
import qs from 'qs'

import { useRoute, useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import { clearToken, getToken, redirectToAuthCenter } from '@monorepo/auth'
import { isIPAddress } from '@monorepo/utils'

import { useAppStore } from '@/store'

// 创建 axios 实例
const baseURL =
  import.meta.env.PROD && isIPAddress()
    ? import.meta.env.VITE_APP_API_SM_URL
    : import.meta.env.VITE_APP_API_URL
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
const centerUrl = import.meta.env.PROD
  ? window.location.origin
  : import.meta.env.VITE_AUTH_CENTER_URL

const exportUrl = ['/space-cloud-office-platform/meeting/excelExport']
// 响应拦截器
service.interceptors.response.use(
  (response) => {
    if (exportUrl.includes(response.config.url || '')) {
      return response
    }

    if (response.request?.responseType === 'blob') {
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

export default {
  service,
  /**
   * get方法，对应get请求
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   */
  get<T>(url: string, params: any): Promise<ResponseData<T>> {
    return new Promise((resolve, reject) => {
      service
        .get(url, {
          params,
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
    config: AxiosRequestConfig = {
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
    config: AxiosRequestConfig = {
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
   * post方法,content-type为multipart/form-data
   * @param {String} url [请求的url地址]
   * @param {Object} params [请求时携带的参数]
   * @param {Object} config [请求时携带的config]
   */
  postFile<T>(
    url: string,
    params: any,
    cancelCallback?: (cancel: () => void) => void,
    config = { headers: { 'content-type': 'multipart/form-data' } }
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
}
