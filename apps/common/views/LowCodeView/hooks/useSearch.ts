import { computed, watch } from 'vue'
import { useLowCode } from '../../../store/modules/lowCode'
import { showSearchType } from '../config'

export const useSearch = () => {
  const lowCode = useLowCode()

  const createFilterBar = computed(() => {
    const controlConfigs =
      lowCode.formDetail?.formConfig.controlConfigs.filter(
        (item: any) => item.visible
      ) || []

    let subTableControl: any[] = []

    // ----------------------------------------------  暂不适用 ----------------------------------------------------
    // const subTable = lowCode.formDetail?.formConfig.controlConfigs.filter(
    //   (item: any) => item.controlType === 'TABLE'
    // )
    // if (subTable?.length) {
    //   subTableControl = subTable
    //     .map((item: any) => {
    //       return item.tableConfig.controls.filter((j: any) => {
    //         if (j.visible) {
    //           j.tableName = item.tableConfig.tableName
    //           return true
    //         }
    //       })
    //     })
    //     .flat()
    // }

    return [...controlConfigs, ...subTableControl].map((item: any) => {
      return {
        formType: item.controlConfig.type,
        tableName: item.tableName,
        ...item.controlConfig,
        field: item.fieldName || item.controlConfig.field,
      }
    })
  })

  watch(
    [() => createFilterBar.value],
    () => {
      if (lowCode?.setSearchConfig) {
        lowCode.setSearchConfig(createFilterBar.value)
      }
    },
    {
      deep: true,
      immediate: true,
    }
  )

  return {
    createFilterBar,
  }
}

