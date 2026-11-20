// 使用 @bizOps 而非 '@/api'：本模块会被 OA 应用动态引入（跨应用引用需避免应用私有别名）
import {
  CustomDictOption,
  CustomDictVO,
  listCustomDictByLabelListApi,
} from '@bizOps/api/customDict'

import { computed, ref } from 'vue'

import { defineStore } from 'pinia'

/**
 * 归一化接口返回：兼容「标签 -> 字典项」映射与数组两种结构
 */
function normalizeDictList(payload: unknown): CustomDictVO[] {
  if (Array.isArray(payload)) {
    return payload as CustomDictVO[]
  }
  if (payload && typeof payload === 'object') {
    return Object.entries(payload as Record<string, CustomDictVO>).map(
      ([key, item]) => ({
        ...item,
        // 以 key 作为 label 兜底，避免映射结构下丢失标签
        label: item?.label ?? key,
      })
    )
  }
  return []
}

/**
 * 解析字典 value：select / json 类型为 JSON 字符串
 */
function parseDictOptions(value?: string): CustomDictOption[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CustomDictOption =>
        !!item && typeof item === 'object' && 'value' in item
    )
  } catch {
    return []
  }
}

/**
 * 自定义字典 Store
 * 页面启动时拉取一次字典数据（按标签查询），供项目相关表单/表格做值-文案转换
 */
export const useCustomDictStore = defineStore('customDict', () => {
  /**
   * 字典项列表
   */
  const dictList = ref<CustomDictVO[]>([])
  /**
   * 加载状态
   */
  const loading = ref(false)
  /**
   * 是否已加载过
   */
  const loaded = ref(false)
  /**
   * 是否已加载过全量字典（按标签列表请求时传入空数组）
   */
  const loadedAll = ref(false)
  /**
   * 已加载过的字典标签
   */
  const loadedLabels = ref<string[]>([])

  /**
   * 标签 -> 字典项 映射（标签全局唯一）
   */
  const dictMap = computed<Record<string, CustomDictVO>>(() => {
    const map: Record<string, CustomDictVO> = {}
    dictList.value.forEach((item) => {
      if (item?.label) {
        map[item.label] = item
      }
    })
    return map
  })

  /**
   * 计算本次需要请求的字典标签
   * @param force 是否强制重新请求
   * @param targetLabels 目标标签列表（为空表示全量）
   * @returns 需要请求的标签列表；空数组表示无需请求；null 表示按全量请求
   */
  function computeRequestLabels(
    force: boolean,
    targetLabels: string[]
  ): string[] | null {
    if (targetLabels.length === 0) {
      // 全量请求
      if (!force && loadedAll.value) return []
      return null
    }
    if (force) return targetLabels
    const missing = targetLabels.filter(
      (label) => !loadedLabels.value.includes(label)
    )
    return missing
  }

  /**
   * 合并字典项（按标签去重，新数据覆盖旧数据）
   */
  function mergeDictList(records: CustomDictVO[]) {
    const merged = new Map<string, CustomDictVO>()
    dictList.value.forEach((item) => {
      if (item?.label) merged.set(item.label, item)
    })
    records.forEach((item) => {
      if (item?.label) merged.set(item.label, item)
    })
    dictList.value = Array.from(merged.values())
  }

  /** 进行中的加载 Promise，避免并发调用提前 return 导致字典未就绪 */
  let loadPromise: Promise<void> | null = null

  /**
   * 拉取字典列表
   * @param force 是否强制重新请求（默认已加载则复用缓存）
   * @param labelList 需要加载的字典标签列表（为空表示加载全量）
   */
  async function loadCustomDictList(
    labelList: string[] = [],
    force: boolean = false
  ) {
    // 等待进行中的请求结束后再判断是否还需补拉
    if (loadPromise) {
      await loadPromise
    }

    const targetLabels = Array.from(
      new Set(labelList.filter((label) => !!label))
    )
    const requestLabels = computeRequestLabels(force, targetLabels)
    // 无需请求
    if (requestLabels && requestLabels.length === 0) return

    loading.value = true
    loadPromise = (async () => {
      try {
        const res: any = await listCustomDictByLabelListApi(requestLabels ?? [])
        const payload = res?.info ?? res?.data ?? res
        const list: CustomDictVO[] = normalizeDictList(payload)
        mergeDictList(list)
        loaded.value = true
        if (requestLabels === null) {
          // 全量加载
          loadedAll.value = true
          loadedLabels.value = list
            .map((item) => item?.label)
            .filter((label): label is string => !!label)
        } else {
          loadedLabels.value = Array.from(
            new Set([
              ...loadedLabels.value,
              ...requestLabels,
              ...list
                .map((item) => item?.label)
                .filter((label): label is string => !!label),
            ])
          )
        }
      } catch (error) {
        console.error('加载自定义字典失败:', error)
      } finally {
        loading.value = false
        loadPromise = null
      }
    })()
    await loadPromise
  }

  /**
   * 根据标签获取字典项
   */
  function getDictByLabel(label?: string | null) {
    if (!label) return undefined
    return dictMap.value[label]
  }

  /**
   * 根据标签获取字典选项（下拉类型的选项数组）
   */
  function getDictOptions(label?: string | null): CustomDictOption[] {
    const item = getDictByLabel(label)
    if (!item) return []
    return parseDictOptions(item.value)
  }

  /**
   * 获取字典选项（下拉格式：value 统一转数字，非法项过滤）
   */
  function getDictSelectOptions(
    label?: string | null
  ): { label: string; value: number }[] {
    return getDictOptions(label)
      .map((option) => ({ label: option.label, value: Number(option.value) }))
      .filter((option) => !Number.isNaN(option.value))
  }

  /**
   * 根据标签 + 值获取字典文案
   * @param label 字典标签
   * @param value 字典值（select 类型按选项匹配；txt / json 类型直接返回字典值）
   * @returns 文案；字典不存在或值未匹配时返回空串（便于调用方回退到静态枚举）
   */
  function getDictLabel(label?: string | null, value?: string | number | null) {
    const item = getDictByLabel(label)
    if (!item) return ''
    const options = parseDictOptions(item.value)
    // 文本 / 对象类型：字典值本身即文案
    if (!options.length) return item.value ?? ''
    if (value === undefined || value === null || value === '') return ''
    const matched = options.find(
      (option) => String(option.value) === String(value)
    )
    return matched?.label ?? ''
  }

  const normalizeOptionText = (text: string) =>
    text.trim().replace(/\s+/g, '').replace(/　/g, '')

  /**
   * 按选项中文 label 反查字典 value（导入场景：Excel 填中文，表单存数字）
   * @param dictLabel 字典标签，如 businessType
   * @param optionLabelOrValue Excel/用户输入的中文文案，或已是数字 value
   * @param fallbackOptions 字典未命中时的静态枚举兜底
   */
  function getDictValueByLabel(
    dictLabel?: string | null,
    optionLabelOrValue?: string | number | null,
    fallbackOptions: { label: string; value: number }[] = []
  ): number | undefined {
    if (
      optionLabelOrValue === undefined ||
      optionLabelOrValue === null ||
      optionLabelOrValue === ''
    ) {
      return undefined
    }

    const dictOptions = getDictSelectOptions(dictLabel)
    const options = [
      ...dictOptions,
      ...fallbackOptions.filter(
        (fb) => !dictOptions.some((opt) => opt.value === fb.value)
      ),
    ]

    // 已是数字 value：直接校验或透传
    if (
      typeof optionLabelOrValue === 'number' ||
      /^\d+$/.test(String(optionLabelOrValue).trim())
    ) {
      const num = Number(optionLabelOrValue)
      if (!Number.isNaN(num)) {
        const byValue = options.find((opt) => opt.value === num)
        return byValue ? byValue.value : num
      }
    }

    const text = String(optionLabelOrValue).trim()
    const exact = options.find((opt) => opt.label === text)
    if (exact) return exact.value

    const norm = normalizeOptionText(text)
    const byNorm = options.find(
      (opt) => normalizeOptionText(opt.label) === norm
    )
    if (byNorm) return byNorm.value

    // 唯一包含关系兜底（避免多选项互相包含时误匹配）
    const includesHits = options.filter(
      (opt) => opt.label.includes(text) || text.includes(opt.label)
    )
    if (includesHits.length === 1) return includesHits[0].value

    return undefined
  }

  return {
    dictList,
    dictMap,
    loading,
    loaded,
    loadedAll,
    loadedLabels,
    loadCustomDictList,
    getDictByLabel,
    getDictOptions,
    getDictSelectOptions,
    getDictLabel,
    getDictValueByLabel,
  }
})
