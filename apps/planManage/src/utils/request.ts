import { cancelReq, useAppStore } from '@planManage/store'
import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios'
import qs from 'qs'

import { ElMessage } from 'element-plus'

import { clearToken, getToken, redirectToAuthCenter } from '@monorepo/auth'
import { isIPAddress } from '@monorepo/utils'

let cancel: any

export const ContentType = {
  from: 'application/x-www-form-urlencoded;charset=UTF-8',
  json: 'application/json',
  file: 'multipart/form-data',
}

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
    if (!cancel) {
      cancel = cancelReq()
    }

    // 记录当前请求的cancelToken,存在store里面
    config.cancelToken = new axios.CancelToken(function (cancelFunc) {
      const item = {
        index: Date.now(), //唯一标识
        cancel: cancelFunc,
      }
      //@ts-ignore
      config.time = item.index
      cancel.editCancelList(item) // // 存入cancelList
    })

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
  (response: AxiosResponse) => {
    if (!cancel) {
      cancel = cancelReq()
    }
    const pendingRequest = cancel.cancelList
    //@ts-ignore
    const requestMark = response.config.time

    const markIndex = pendingRequest.findIndex((item: any) => {
      return item.index === requestMark
    })

    // 有response证明请求结束，就删除该标识。
    if (markIndex > -1) {
      // 删掉在pendingRequest中的请求标识
      cancel.deleteCancelList(markIndex)
    }

    const { success, msg, code } = response.data

    if (code === 404) {
      ElMessage.error('资源不存在')
    } else if (code === 403) {
      ElMessage.error('权限不足，请联系管理员')
    } else if (code === 503) {
      ElMessage.error('服务器繁忙，请稍后再试')
    } else if (code === 20011) {
      // restUserInfo()
    } else if (code !== 200) {
      ElMessage.error('请求失败，' + (msg ? msg : `状态码：${code}`))
    }

    if (success) {
      return response.data
    }

    // 响应数据为二进制流处理(Excel导出)
    if (
      [
        '/excel/contractTemplate',
        '/excel/nodeTemplate',
        '/excel/specialPlanTemplate',
        '/excel/yearPlanTemplate',
        '/excel/monthPlanTemplate',
        '/excel/singlePlanTemplate',
        '/user/sendSmsCode',
      ].includes(response.config.url || '')
    ) {
      return response
    }

    if (exportUrl.includes(response.config.url || '')) {
      return response
    }

    return response.data

    // const { code, msg } = response.data
    // if (code === 404) {
    //   ElMessage.error('资源不存在')
    // } else if (code === 403) {
    //   ElMessage.error('权限不足，请联系管理员')
    // } else if (code === 503) {
    //   ElMessage.error('服务器繁忙，请稍后再试')
    // } else if (code === 20011) {
    //   // 需要重新登录
    //   clearToken()
    //   const appStore = useAppStore()
    //   redirectToAuthCenter(window.location.href, {
    //     centerUrl,
    //     isLogout: true,
    //     systemId: appStore.systemId,
    //   })
    // } else if (code !== 200) {
    //   ElMessage.error('请求失败，' + (msg ? msg : `状态码：${code}`))
    // }
    // return response.data
  },
  (error: any) => {
    if (error?.response?.data) {
      axios.isCancel(error)
      const { code, msg } = error.response.data
      // token 过期,重新登录
      if (code === 'A0230' || code === '20011') {
        // restUserInfo()
      } else {
        ElMessage.error(msg || '系统出错')
      }
    }
    return Promise.reject(error.message)
  }
)

/**
 * @description: 重置用户信息
 */
let timer = 0
const restUserInfo = () => {
  if (timer) {
    clearTimeout(timer)
  }
  timer = setTimeout(() => {
    // 需要重新登录
    clearToken()
    const appStore = useAppStore()
    // redirectToAuthCenter(window.location.href, {
    //   centerUrl,
    //   isLogout: true,
    //   systemId: appStore.systemId,
    // })
  }, 1000)
}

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
