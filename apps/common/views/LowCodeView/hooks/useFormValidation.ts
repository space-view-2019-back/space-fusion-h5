import { computed, ref, watch } from 'vue'

/**
 * 表单验证 Hook
 * 负责生成表单验证规则
 */
export function useFormValidation(formList: any) {
  // 缓存验证相关的数据，只包含影响验证规则的属性
  const validationRelevantData = ref<any[]>([])

  /**
   * 提取影响验证规则的属性
   * 对于 userSelectSearch 类型，只提取必要的属性
   */
  const extractValidationData = (items: any[]) => {
    if (!items) return []
    
    return items.map((item: any) => {
      // 对于 userSelectSearch 类型，只提取影响验证规则的属性
      if (item.type === 'userSelectSearch') {
        return {
          type: item.type,
          required: item.required,
          label: item.label,
          field: item.field,
          placeholder: item.placeholder,
        }
      }
      // 其他类型返回完整对象（保持原有行为）
      return item
    })
  }

  /**
   * 检查两个对象的关键属性是否相同（用于 userSelectSearch 类型）
   */
  const isValidationDataEqual = (oldItem: any, newItem: any) => {
    if (!oldItem || !newItem) return oldItem === newItem
    
    // 对于 userSelectSearch 类型，只比较影响验证规则的属性
    if (oldItem.type === 'userSelectSearch' && newItem.type === 'userSelectSearch') {
      return (
        oldItem.type === newItem.type &&
        oldItem.required === newItem.required &&
        oldItem.label === newItem.label &&
        oldItem.field === newItem.field &&
        oldItem.placeholder === newItem.placeholder
      )
    }
    // 其他类型：如果类型相同，比较影响验证规则的属性
    if (oldItem.type === newItem.type) {
      return (
        oldItem.type === newItem.type &&
        oldItem.required === newItem.required &&
        oldItem.label === newItem.label &&
        oldItem.field === newItem.field &&
        oldItem.placeholder === newItem.placeholder
      )
    }
    // 类型不同，肯定不同
    return false
  }

  /**
   * 监听 formList 变化，但只在实际影响验证规则的属性变化时更新
   * 对于 userSelectSearch 类型，只比较关键属性，避免其他属性变化触发更新
   */
  watch(
    () => formList.value,
    (newList, oldList) => {
      if (!newList) {
        if (validationRelevantData.value.length > 0) {
          validationRelevantData.value = []
        }
        return
      }

      const newValidationData = extractValidationData(newList)
      const oldValidationData = validationRelevantData.value

      // 检查是否有实际变化（对于 userSelectSearch 类型，只比较关键属性）
      let hasChanged = false
      if (newValidationData.length !== oldValidationData.length) {
        hasChanged = true
      } else {
        for (let i = 0; i < newValidationData.length; i++) {
          const oldItem = oldValidationData[i]
          const newItem = newValidationData[i]
          
          // 对于 userSelectSearch 类型，只比较关键属性
          if (newItem?.type === 'userSelectSearch') {
            if (
              oldItem?.type !== newItem.type ||
              oldItem?.required !== newItem.required ||
              oldItem?.label !== newItem.label ||
              oldItem?.field !== newItem.field ||
              oldItem?.placeholder !== newItem.placeholder
            ) {
              hasChanged = true
              break
            }
          } else {
            // 其他类型使用完整比较
            if (!isValidationDataEqual(oldItem, newItem)) {
              hasChanged = true
              break
            }
          }
        }
      }

      // 只有在实际变化时才更新
      if (hasChanged) {
        validationRelevantData.value = newValidationData
      }
    },
    { immediate: true }
  )

  /**
   * 生成表单验证规则
   */
  const generateRules = computed(() => {
    const validationRules: any = {}

    if (!validationRelevantData.value) return validationRules

    validationRelevantData.value.forEach((item: any) => {
      if (item.type === 'title') return // 标题不需要验证

      const fieldRules: any[] = []

      // 必填验证
      if (item.required) {
        fieldRules.push({
          required: true,
          message: item.placeholder || `请输入${item.label}`,
          trigger: ['blur', 'change'],
        })
      }

      // 根据字段类型添加特定验证
      switch (item.type) {
        case 'input':
          // 文本输入框验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                // 将值转换为字符串再验证长度
                const strValue = value != null ? String(value) : ''
                if (strValue.length < 1 || strValue.length > 200) {
                  callback(new Error('长度在 1 到 200 个字符'))
                } else {
                  callback()
                }
              },
              trigger: 'blur',
            })
          }
          break

        case 'inputNumber':
          // 数字输入框验证
          if (item.required) {
            fieldRules.push({
              type: 'number',
              message: '请输入有效的数字',
              trigger: 'blur',
            })
          }
          break

        case 'select':
        case 'radio':
          // 选择框验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                if (!value && value !== 0) {
                  callback(new Error(item.placeholder || `请选择${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: ['blur, change'],
            })
          }
          break

        case 'checkbox':
          // 多选框验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                if (!value || (Array.isArray(value) && value.length === 0)) {
                  callback(new Error(item.placeholder || `请选择${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: ['blur, change'],
            })
          }
          break

        case 'userSelectSearch':
          // 用户选择验证
          if (item.required) {
            fieldRules[0].message = `请选择${item.label}`
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                if (!value || (Array.isArray(value) && value.length === 0)) {
                  callback(new Error(`请选择${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: ['blur, change'],
            })
          }
          break

        case 'datePicker':
          // 日期选择验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                const isRange =
                  item.props?.type === 'daterange' ||
                  item.props?.type === 'datetimerange'
                if (
                  !value ||
                  (isRange &&
                    (!Array.isArray(value) ||
                      value.length < 2 ||
                      !value[0] ||
                      !value[1]))
                ) {
                  callback(new Error(item.placeholder || `请选择${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: ['blur, change'],
            })
          }
          break

        case 'timePicker':
          // 时间选择验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                if (!value) {
                  callback(new Error(item.placeholder || `请选择${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: ['blur, change'],
            })
          }
          break

        case 'cascader':
          // 级联选择验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                if (!value || (Array.isArray(value) && value.length === 0)) {
                  callback(new Error(item.placeholder || `请选择${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: ['blur, change'],
            })
          }
          break

        case 'uploadImage':
        case 'uploadFile':
          // 文件上传验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                if (!value || (Array.isArray(value) && value.length === 0)) {
                  callback(new Error(item.placeholder || `请上传${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: ['blur, change'],
            })
          }
          break
      }

      // 如果有验证规则，则添加到字段规则中
      if (fieldRules.length > 0) {
        validationRules[item.field] = fieldRules
      }
    })

    console.log(validationRules, 'validationRules')

    return validationRules
  })

  return {
    generateRules,
  }
}
