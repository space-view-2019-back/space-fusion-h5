import { nextTick, ref, watch } from 'vue'

export type SatelliteOption = {
  value: string
  label: string
}

export function useSatelliteSelectBar(args: {
  options: { value: SatelliteOption[] }
  model: { value: string[] }
  emit: (evt: 'update:modelValue', value: string[]) => void
}) {
  const checkAll = ref(false)
  const isIndeterminate = ref(true)
  const initialized = ref(false)

  const setModel = (next: string[]) => {
    args.emit('update:modelValue', next)
  }

  const changeAll = (checked?: unknown) => {
    // Checkbox change 事件通常会带来新 checked 值。
    // 这里不要依赖当前 checkAll.value（可能尚未更新），否则会出现一直全选/点击无反应。
    const shouldCheck =
      typeof checked === 'boolean'
        ? checked
        : checked == null
          ? checkAll.value
          : Boolean(checked)

    checkAll.value = shouldCheck
    isIndeterminate.value = false
    setModel(shouldCheck ? args.options.value.map((i) => i.value) : [])
  }

  const handleCheckedChange = (value: unknown) => {
    // Element Plus CheckboxGroup（受控）：以 update:model-value / change 为主
    const arr = Array.isArray(value)
      ? value
      : value == null
        ? []
        : [value]
    const nextValues = arr.map((v) => String(v))

    setModel(nextValues)
    const checkedCount = nextValues.length
    const total = args.options.value.length
    checkAll.value = total > 0 && checkedCount === total
    isIndeterminate.value = checkedCount > 0 && checkedCount < total
  }

  // 父组件传入的 options 常为 computed + map() 每次都是新数组引用，不能 watch「引用本身」否则会与点击竞态。
  const optionsFingerprint = () =>
    [...(args.options.value || []).map((i) => String(i.value))].sort().join('|')

  // 选项变化：首次默认全选；后续仅过滤无效项并更新全选/半选态
  watch(
    optionsFingerprint,
    () => {
      const list = args.options.value || []

      const valid = new Set((list || []).map((i) => i.value))
      if (!initialized.value) {
        const init = (list || []).map((i) => i.value)
        setModel(init)
        checkAll.value = init.length > 0
        isIndeterminate.value = false
        initialized.value = true
        return
      }

      const filtered = (args.model.value || []).filter((id) => valid.has(id))
      if (filtered.length !== (args.model.value || []).length) setModel(filtered)

      const checkedCount = filtered.length
      const total = (list || []).length
      checkAll.value = total > 0 && checkedCount === total
      isIndeterminate.value = checkedCount > 0 && checkedCount < total
    },
    { immediate: true }
  )

  // model 变化：同步全选/半选态（避免父组件改值后 UI 不一致）
  watch(
    () => args.model.value,
    (val) => {
      const checkedCount = (val || []).length
      const total = args.options.value.length
      checkAll.value = total > 0 && checkedCount === total
      isIndeterminate.value = checkedCount > 0 && checkedCount < total
    },
    { deep: true }
  )

  return {
    checkAll,
    isIndeterminate,
    changeAll,
    handleCheckedChange,
  }
}

