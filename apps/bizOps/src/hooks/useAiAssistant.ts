import { computed } from 'vue'

import { getToken } from '@monorepo/auth'
import { isIPAddress } from '@monorepo/utils'

/** 经管 AI 助手 iframe 地址（与全局浮窗共用同一套拼接逻辑） */
export function useAiAssistant() {
  const assistantBaseUrl = computed(() => {
    const url =
      import.meta.env.PROD && isIPAddress()
        ? import.meta.env.VITE_AI_ASSISTANT_BIZ_OPS_SM_URL
        : import.meta.env.VITE_AI_ASSISTANT_BIZ_OPS_URL
    return url?.trim() || ''
  })

  const iframeSrc = computed(() => {
    const base = assistantBaseUrl.value
    if (!base) return ''

    const token = getToken()
    if (!token) return ''

    if (/[?&]token=$/i.test(base)) {
      return `${base}${encodeURIComponent(token)}`
    }
    if (/[?&]token=/i.test(base)) {
      return base.replace(
        /([?&]token=)[^&]*/i,
        `$1${encodeURIComponent(token)}`
      )
    }

    const joiner = base.includes('?') ? '&' : '?'
    return `${base}${joiner}token=${encodeURIComponent(token)}`
  })

  return {
    assistantBaseUrl,
    iframeSrc,
  }
}
