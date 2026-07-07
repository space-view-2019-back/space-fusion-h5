import eventbus from '@common/utils/eventbus'
import { cloneDeep } from 'lodash-es'

import { computed, ref, watch } from 'vue'

import { useLowCode } from '../../../store/modules/lowCode'
import {
  buildDatePickerFieldConfig,
  buildUserSelectSearchFieldConfig,
  getCachedDictionaryOptions,
  getDatePickerFormat,
  getSelectUseDictionary,
  isDatePickerField,
  isSelectField,
  isUserSelectSearchField,
  loadDictionaryOptions,
  normalizeSubTableDateControl,
  normalizeSubTableSelectControl,
  normalizeSubTableUserSelectControl,
  preloadSelectDictionaryOptions,
  resolveCustomTableControls,
  resolveDatePickerPropType,
} from '../utils/formatCellValue'
import { systemFields } from '../config'

/**
 * 表单数据管理 Hook
 * 负责表单数据的初始化、默认值设置、字段配置等
 */
export function useFormData() {
  const lowCodeStore = useLowCode()
  const form = ref<any>({})
  const currentRowId = ref('')
  const currentProcessId = ref('')
  const currentNodeId = ref<string | number>('')

  eventbus.$on('fileToData', (data: any) => {
    Object.keys(data).forEach((key: string) => {
      form.value[key] = data[key]
    })
  })

  /**
   * 获取表单配置列表
   */
  const formList = computed(() => {
    return (
      (lowCodeStore.formDetail?.formConfig.controlConfigs as any[]) || []
    ).map((item: any) => {
      const mainTableName = lowCodeStore.formDetail?.mainTableName
      if (item.controlType == 'TABLE') {
        return {
          ...item,
          ...item.tableConfig,
        }
      }

      if (item.controlType == 'CUSTOM_TABLE') {
        const controls = resolveCustomTableControls(item)

        return {
          ...item,
          ...item.controlConfig,
          controlType: 'CUSTOM_TABLE',
          fieldName: item.fieldName,
          tableConfig: {
            ...(item.controlConfig?.tableConfig ||
              item.tableConfig ||
              {}),
            tableName: item.fieldName,
            controls: controls
              .map(normalizeSubTableDateControl)
              .map(normalizeSubTableSelectControl)
              .map(normalizeSubTableUserSelectControl),
          },
        }
      }

      if (isSelectField(item)) {
        return {
          ...item.controlConfig,
          tableName: mainTableName,
          useDictionary: getSelectUseDictionary(item.controlConfig),
          props: {
            ...item.controlConfig.props,
            multiple: item.controlConfig.multiple,
          },
        }
      }

      if (isDatePickerField(item)) {
        return buildDatePickerFieldConfig(item, mainTableName)
      }

      if (isUserSelectSearchField(item)) {
        const config = buildUserSelectSearchFieldConfig(item, mainTableName)
        if (config.multiple) {
          form.value[config.field] = form.value[config.field] || []
        } else {
          form.value[config.field] = form.value[config.field] || ''
        }
        return config
      }

      if (item.controlType == 'DEPARTMENT') {
        return {
          ...item,
          type: 'select',
          tableName: mainTableName,
          props: {
            ...item.controlConfig.props,
            options: lowCodeStore.departmentList,
            multiple: item.controlConfig.multiple,
          },
        }
      }

      return {
        ...item.controlConfig,
        fieldName: item.controlConfig.fieldName || item.fieldName,
        tableName: mainTableName,
      }
    })
  })

  /**
   * 设置表单默认值
   */
  const setDefaultValues = () => {
    lowCodeStore.formDetail?.formConfig.controlConfigs.map((item: any) => {
      if (!item.controlConfig?.defaultValue) {
        return
      }

      if (item.controlConfig.type == 'select') {
        const targetData = item.controlConfig.props.options.find(
          (option: any) => option.label === item.controlConfig.defaultValue
        )
        if (targetData) {
          return (form.value[item.controlConfig.field] = targetData.value)
        }
      }

      if (item.controlConfig.type == 'uploadFile') {
        form.value[item.controlConfig.field] = []
        return
      }

      if (isDatePickerField(item)) {
        const propType = resolveDatePickerPropType(item)
        const isRange =
          propType === 'daterange' || propType === 'datetimerange'
        if (item.controlConfig?.defaultValue) {
          form.value[item.controlConfig.field] = item.controlConfig.defaultValue
        } else if (isRange) {
          form.value[item.controlConfig.field] =
            form.value[item.controlConfig.field] || []
        }
        return
      }

      form.value[item.controlConfig.field] = item.controlConfig.defaultValue
    })
  }

  /**
   * 获取字段属性配置
   */
  const getProps = (row: any) => {
    if (row.type === 'datePicker') {
      return row.props
    }

    if (row.props.type == 'datetime' || row.props.type == 'datetimerange') {
      return {
        ...row.props,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
      }
    }

    if (row.type == 'select' && row.props.type == 'departmentSelect') {
      return {
        multiple: row.multiple,
        props: {
          value: 'id',
          label: 'deptName',
          children: 'children',
          multiple: row.multiple,
          checkStrictly: true,
        },
      }
    }

    if (row.type == 'select' && row.props.dataType == 'dictionary') {
      return {
        ...row.props,
        props: {
          multiple: row.multiple,
        },
      }
    }

    return row.props
  }

  /**
   * 获取日期格式
   */
  const getFormat = (row: any): string => {
    return getDatePickerFormat(row.props?.type)
  }

  /**
   * 获取日期值格式
   */
  const getValueFormat = (row: any): string => {
    return getDatePickerFormat(row.props?.type)
  }

  /**
   * 获取选项列表
   */

  const dictionaryInfoList = ref<{ [key: string]: any[] }>({})

  watch(
    () => lowCodeStore.formDetail?.formConfig?.controlConfigs,
    (controlConfigs) => {
      if (!controlConfigs?.length) return
      preloadSelectDictionaryOptions(controlConfigs)
    },
    { immediate: true }
  )

  const getDictionaryListByServicePath = async (item: any) => {
    const options = await loadDictionaryOptions(item)
    dictionaryInfoList.value[item.value] = options
  }

  const getOptions = (item: any) => {
    if (
      item.type == 'select' ||
      item.type == 'radio' ||
      item.type == 'checkbox'
    ) {
      const useDictionary = getSelectUseDictionary(item)
      if (useDictionary) {
        const cached =
          dictionaryInfoList.value[useDictionary.value] ||
          getCachedDictionaryOptions(useDictionary)
        if (cached.length > 0) {
          return cached
        }
        getDictionaryListByServicePath(useDictionary)
      }

      if (item.props.options?.length) {
        return item.props.options
      }

      if (item.props.type == 'departmentSelect') {
        return lowCodeStore.deptList
      }

      return []
    }
    if (item.type == 'userSelectSearch') {
      return lowCodeStore.userSelect
    }

    return []
  }

  const getFormType = (item: any) => {
    if (item.props.dataType === 'dictionary') {
      return 'cascader'
    }
    return item.type
  }

  /**
   * 判断是否使用 SelectV2
   */
  const isSelectV2 = (item: any) => {
    if (item.type == 'select' && item.props.type == 'departmentSelect') {
      return 'selectV2'
    }
    return 'select'
  }

  /**
   * 获取基础配置
   */
  const getBase = (item: any) => {
    if (item.type == 'userSelectSearch') {
      return lowCodeStore.userNicknameMap
    }
    return {}
  }

  /**
   * 获取组件样式类
   */
  const getClass = (component: any) => {
    // 文本域
    if (component.type == 'input' && component.props.type == 'textarea') {
      return 'w-full'
    }

    if (component.type == 'inputNumber') {
      return 'input-number'
    }

    if (component.componentType === '2') {
      if (component.type === 'title') {
        return 'w-full'
      }
      return ''
    }

    if (
      component.componentType === '3' ||
      component.controlType == 'TABLE' ||
      component.controlType == 'CUSTOM_TABLE'
    ) {
      if (
        component.props?.type == 'departmentSelect' ||
        component.props?.type == 'phone'
      ) {
        return ''
      }
      return 'w-full'
    }

    return ''
  }

  /**
   * 重置表单数据
   */
  const resetForm = () => {
    form.value = {}
    currentRowId.value = ''
    currentProcessId.value = ''
    currentNodeId.value = ''
  }

  /**
   * 加载编辑数据
   */
  const loadEditData = (data: any) => {
    currentRowId.value = data.id
    currentProcessId.value = data.processId

    systemFields.forEach((field) => {
      if (data.mainData) {
        delete data.mainData[field]
      }
    })

    form.value = cloneDeep(data.mainData) || {}
  }

  const handleUpdateModelValue = (field: string, value: any, item?: any) => {
    if (item?.props?.dataType === 'dictionary') {
      // 多维数组
      if (Array.isArray(value) && Array.isArray(value[0])) {
        form.value[field] = value.map((item: any) => item[item.length - 1])
        return
      }

      if (Array.isArray(value)) {
        form.value[field] = value[value.length - 1]
        return
      }
    }
    form.value[field] = value
  }

  return {
    form,
    formList,
    currentRowId,
    currentProcessId,
    currentNodeId,
    setDefaultValues,
    getProps,
    getFormat,
    getValueFormat,
    getOptions,
    getFormType,
    isSelectV2,
    getBase,
    getClass,
    resetForm,
    loadEditData,
    handleUpdateModelValue,
  }
}
