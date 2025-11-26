import { computed } from 'vue'

/**
 * 表单验证 Hook
 * 负责生成表单验证规则
 */
export function useFormValidation(formList: any) {
  /**
   * 生成表单验证规则
   */
  const generateRules = computed(() => {
    const validationRules: any = {}

    if (!formList.value) return validationRules

    formList.value.forEach((item: any) => {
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
              min: 1,
              max: 200,
              message: '长度在 1 到 200 个字符',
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
              trigger: 'change',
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
              trigger: 'change',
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
              trigger: 'change',
            })
          }
          break

        case 'datePicker':
          // 日期选择验证
          if (item.required) {
            fieldRules.push({
              validator: (rule: any, value: any, callback: any) => {
                if (!value) {
                  callback(new Error(item.placeholder || `请选择${item.label}`))
                } else {
                  callback()
                }
              },
              trigger: 'change',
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
              trigger: 'change',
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
              trigger: 'change',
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
              trigger: 'change',
            })
          }
          break
      }

      // 如果有验证规则，则添加到字段规则中
      if (fieldRules.length > 0) {
        validationRules[item.field] = fieldRules
      }
    })

    return validationRules
  })

  return {
    generateRules,
  }
}

