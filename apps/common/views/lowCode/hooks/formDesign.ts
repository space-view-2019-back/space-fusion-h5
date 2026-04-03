import { ElMessage } from 'element-plus'

import lowCodeAPI from '../../../api/low-code'
import { useAppStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import { ComponentTypeMapping } from '../config'
import { FormStatus } from '../config'

export const useFormDesign = () => {
  const lowCode = useLowCode()
  const appStore = useAppStore()
  // 获取组件类型
  const getControlType = (component: any): string => {
    if (!component.type) {
      throw new Error('component.type 不能为空')
    }

    if (component.type === 'title') {
      return ComponentTypeMapping.title
    }

    if (component.type === 'input' || component.type === 'inputNumber') {
      switch (component.props.type) {
        case 'textarea':
          if (component.props.isInfo) {
            return ComponentTypeMapping.title
          }

          return ComponentTypeMapping.textarea
        case 'number':
          return ComponentTypeMapping.inputNumber
      }
    }

    if (component.type === 'blankFill') {
      return ComponentTypeMapping.blankFill
    }

    if (component.type === 'select') {
      switch (component.props.type) {
        case 'departmentSelect':
          component.props.isMultiple = component.multiple
          component.props.multiple = component.multiple

          return component.props.isMultiple
            ? ComponentTypeMapping.departmentSelectMulti
            : ComponentTypeMapping.departmentSelect
        default:
          if (component.multiple) {
            return ComponentTypeMapping.dropdownMulti
          }

          return ComponentTypeMapping.dropdownSingle
      }
    }

    if (component.type === 'datePicker') {
      switch (component.props.type) {
        case 'datePicker':
          return ComponentTypeMapping.datePicker
        case 'datetime':
          return ComponentTypeMapping.datePicker
        case 'daterange':
          return ComponentTypeMapping.daterange
        case 'datetimerange':
          return ComponentTypeMapping.daterange
      }
    }

    if (component.type === 'userSelectSearch') {
      component.props.isMultiple = component.multiple
      component.props.multiple = component.multiple

      return component.props.isMultiple
        ? ComponentTypeMapping.userSelectSearchMulti
        : ComponentTypeMapping.userSelectSearch
    }

    // 判断是否是模板表格
    if (component.props.type === 'templateTable') {
      return ComponentTypeMapping.templateTable
    }

    // @ts-ignore
    return ComponentTypeMapping[component.type]
  }

  // 获取填空题配置
  const getFillBlankConfig = (component: any) => {
    return {
      template: component.props.template || '',
    }
  }

  // 获取时间配置
  const getDateConfig = (component: any) => {
    if (component.type === 'datePicker') {
      switch (component.props.type) {
        case 'datePicker':
          return {
            format: 'yyyy-MM-dd',
            showTime: false,
          }
        case 'datetime':
          return {
            format: 'yyyy-MM-dd HH:mm:ss',
            showTime: true,
          }
        case 'daterange':
          return {
            format: 'yyyy-MM-dd',
            autoCalculateDuration: component.duration,
            showTime: false,
          }
        case 'datetimerange':
          return {
            format: 'yyyy-MM-dd HH:mm:ss',
            showTime: true,
            autoCalculateDuration: component.duration,
          }
      }
    }
  }

  // 获取选项
  const getOptions = (component: any) => {
    if (['checkbox', 'radio', 'select'].includes(component.type)) {
      if (component.controlConfig) {
        return component.controlConfig.props.options
      }
      return component.props.options
    }

    return []
  }

  // 获取可发布人员
  const getInitiatorPermissionList = (formInfo: any) => {
    const initiatorPermissionList: any[] = []

    if (formInfo.permissionType === '1') {
      initiatorPermissionList.push({
        permissionType: '1',
      })
    }

    if (formInfo.permissionType === '2') {
      formInfo.userId.forEach((item: any) => {
        initiatorPermissionList.push({
          permissionType: '2',
          userId: item,
        })
      })
    }

    return initiatorPermissionList
  }

  // 获取表单管理员
  const getAdminPermissionList = (formInfo: any) => {
    const initiatorPermissionList: any[] = []

    if (formInfo.formAdminType === '1') {
      initiatorPermissionList.push({
        permissionType: '1',
      })
    }

    if (formInfo.formAdminType === '2') {
      formInfo.userId.forEach((item: any) => {
        initiatorPermissionList.push({
          permissionType: '2',
          userId: item,
        })
      })
    }

    return initiatorPermissionList
  }

  // 获取子表配置
  const getSubTableConfig = async (component: any, formInfo: any) => {
    const subTableName = component.subTableName
    if (component.type === 'subTable') {
      return {
        subTableName: subTableName,
        mainTableField: false,
        tableConfig: {
          tableLabel: component.label,
          tableName: component.tableConfig?.tableName,
          controls: component.subTableComponents.map((item: any) => {
            // 移除旧的 controlConfig，避免嵌套传递旧值
            const { controlConfig: oldControlConfig, ...restItem } = item
            return {
              ...restItem,
              defaultValue: '',
              // 基础属性
              controlType: getControlType(item),
              label: item.label,
              required: item.required,
              visible: item.print,
              mainTableField: true,

              controlConfig: restItem, // 使用清理后的最新数据
              dateConfig: getDateConfig(item),
              fillBlankConfig: getFillBlankConfig(item),
            }
          }),
        },
      }
    }
    return {}
  }

  const getGroupId = async (formInfo: any) => {
    const group = lowCode.groupSelect.find(
      (item: any) => item.value === formInfo.groupId
    )

    if (!group) {
      const res = await lowCodeAPI.createFormGroup({
        groupName: formInfo.groupId,
        systemId: appStore.systemId,
      })
      if (res.status) {
        return res.info
      }
      return ''
    }

    return formInfo.groupId
  }

  const saveConfig = async (
    data: any,
    formInfo: any,
    callback: (info: any) => void
  ) => {
    // 等待所有异步操作完成
    const controlConfigs = await Promise.all(
      data.map(async (component: any) => {
        if (component.type === 'title') {
          component.titleConfig = {
            title: component.label,
          }
        }

        return {
          ...component,
          defaultValue: '',
          // 基础属性
          controlType: getControlType(component),
          label: component.label,
          required: component.required,
          visible: component.print,
          mainTableField: true,
          controlConfig: component,
          dateConfig: getDateConfig(component),
          options: getOptions(component),
          optionSourceType:
            component.props.dataType === 'dictionary'
              ? 'REMOTE'
              : 'DEFAULT_LOCAL',

          ...(await getSubTableConfig(component, formInfo)),
        }
      })
    )

    if (lowCode.formDesignData) {
      // 过滤被删除的组件
      const deletedComponents = lowCode.formDesignData.controlConfigs
        .filter(
          (item: any) =>
            !controlConfigs.some((i: any) => i.fieldName === item.fieldName)
        )
        .map((item: any) => ({
          ...item,
          deleted: true,
        }))

      controlConfigs.push(...deletedComponents)
    }

    const config: any = {
      systemId: appStore.systemId,
      // 基本信息
      formName: formInfo.formName, // 表单名称，可以后续添加配置
      formDescription: formInfo.formDescription, // 表单描述，可以后续添加配置
      // 表单配置
      controlConfigs,
      // 可发布人员
      initiatorPermissionList: getInitiatorPermissionList(formInfo),
      // 指定表单管理人员
      adminPermissionList: getAdminPermissionList(formInfo),
      // 所在分组
      groupId: await getGroupId(formInfo),
      // 表单状态
      formStatus: lowCode.formDesignData?.formStatus || FormStatus.DISABLED,
    }

    if (controlConfigs.some((item: any) => !item.mainTableField)) {
      config.subTableConfigs = controlConfigs
        .filter((item: any) => !item.mainTableField)
        .map((item) => {
          return {
            subTableName: item.subTableName,
            subTableLabel: item.label,
          }
        })
    }

    console.log(config, '------config--------')
    let res: any
    if (formInfo.id) {
      // @ts-ignore
      config.id = formInfo.id
      // @ts-ignore
      res = await lowCodeAPI.updateForm(config)
    } else {
      res = await lowCodeAPI.createForm(config)
    }

    if (res.status) {
      ElMessage.success('保存成功')
      callback(res.info)
    }
  }

  return {
    saveConfig,
  }
}
