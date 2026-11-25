/**
 * API 客户端统一导出
 * 提供配置好的 API 实例，使用 openapi-generator 生成的代码
 */
import axios from 'axios'

import { ElMessage } from 'element-plus'

import { clearToken, getToken, redirectToAuthCenter } from '@monorepo/auth'

import {
  AppropriationRequestControllerApi,
  BudgetExecutionControllerApi,
  Configuration as BizOpsConfiguration,
  ContractControllerApi,
  CustomDictControllerApi,
  InvoiceApplicationControllerApi,
  OpsOverviewControllerApi,
  ProjectControllerApi,
  ReceiptNoticeControllerApi,
} from '@/api/generated/sat-biz-ops'
import { useAppStore } from '@/store'

import request from './request'

const baseURL = request.service.defaults.baseURL || ''

/** 不带 baseURL，由 Configuration.basePath 拼微服务前缀；拦截器返回完整 response */
const axiosInstance = axios.create({
  timeout: 50000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' },
})

axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = getToken()
    if (accessToken) {
      config.headers.Authorization = accessToken
    }
    return config
  },
  (error) => Promise.reject(error)
)

const centerUrl = import.meta.env.PROD
  ? window.location.origin
  : import.meta.env.VITE_AUTH_CENTER_URL

axiosInstance.interceptors.response.use(
  (response) => {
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
    return response
  },
  (error) => Promise.reject(error.message)
)

const bizOpsApiConfiguration = new BizOpsConfiguration({
  basePath: `${baseURL}/space-fusion-biz-ops`,
})

export const appropriationRequestApi = new AppropriationRequestControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)

export const contractApi = new ContractControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)

export const customDictApi = new CustomDictControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)

export const projectApi = new ProjectControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)

export const receiptNoticeApi = new ReceiptNoticeControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)

export const invoiceApplicationApi = new InvoiceApplicationControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)

export const opsOverviewApi = new OpsOverviewControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)

export const budgetExecutionApi = new BudgetExecutionControllerApi(
  bizOpsApiConfiguration,
  undefined,
  axiosInstance
)
