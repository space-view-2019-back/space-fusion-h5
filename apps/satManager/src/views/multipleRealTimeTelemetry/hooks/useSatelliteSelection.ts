import Bus from '@satManager/utils/eventbus'

import { computed, nextTick, Ref, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { useAppStore } from '@/store'
import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

/**
 * 卫星选择和订阅管理 Hook
 */
export const useSatelliteSelection = (props: {
  win: any
  checkedSatellite: any
  customParamMap: Ref<Record<string, string[]>>
}) => {
  const appStore = useAppStore()
  const AITStore = multipleRealTimeTelemetryStore()

  const packId = ref<string[]>([])
  const checkAll = ref(false)
  const isIndeterminate = ref(true)

  // 卫星包映射
  const satelliteToPackId = ref<{ [key: string]: string }>({})

  // 获取当前包
  const currentPack = ref()

  // 获取已选择的卫星列表（过滤掉没有包的卫星）
  const selectedSatelliteList = computed(() => {
    if (!currentPack.value) {
      return []
    }

    console.log(currentPack.value, 'currentPack.value.pkgId')

    const ids = Object.keys(currentPack.value.pkgId)
    return appStore.satelliteMultiSelectList.filter((i) => ids.includes(i.id))
  })

  // 添加自定义包参数
  const addCustomParamMap = (satelliteId: string[]) => {
    satelliteId.forEach((item) => {
      if (props.customParamMap.value[item]) {
        AITStore.setCustomParamMap(item, props.customParamMap.value[item])
      }
    })
  }

  // 添加订阅包
  const addSubscribedPackages = (satelliteId: string[]) => {
    if (Object.keys(props.customParamMap.value).length > 0) {
      addCustomParamMap(satelliteId)
      return
    }

    satelliteId.forEach((item) => {
      let _pkgId = ''
      // 优先使用 currentPack，因为 selectedSatelliteList 是基于它计算的，能确保包含该卫星的包ID
      if (currentPack.value && currentPack.value.pkgCode == props.win.value) {
        _pkgId = currentPack.value.pkgId?.[item] || ''
      }

      // 如果没有找到，再尝试从 store 中查找
      if (!_pkgId) {
        _pkgId =
          AITStore.selectedPackages.find((e) => e.pkgCode == props.win.value)
            ?.pkgId[item] || ''
      }

      packId.value.push(_pkgId)
      try {
        satelliteToPackId.value[item] = _pkgId
      } catch (error) {
        console.log(error)
      }

      if (
        AITStore.subscribedPackages[item] &&
        Array.isArray(AITStore.subscribedPackages[item])
      ) {
        if (_pkgId) {
          if (!AITStore.subscribedPackages[item].includes(_pkgId)) {
            AITStore.subscribedPackages[item].push(_pkgId)
          }
        } else {
          console.error('未找到包Id', {
            satelliteId: item,
            pkgCode: props.win.value,
          })
          ElMessage.warning('未找到包Id')
          // Bus.$emit('removePackId', {
          //   satelliteId: item,
          //   pkgCode: props.win.value,
          // })
        }
      } else {
        if (_pkgId) {
          AITStore.subscribedPackages[item] = [_pkgId]
        } else {
          console.error('未找到包Id', {
            satelliteId: item,
            pkgCode: props.win.value,
          })
          ElMessage.warning('未找到包Id')
          // Bus.$emit('removePackId', {
          //   satelliteId: item,
          //   pkgCode: props.win.value,
          // })
        }
      }
    })
  }

  // 删除自定义包参数
  const deleteCustomParamMap = (satelliteId: string[]) => {
    satelliteId.forEach((item) => {
      if (props.customParamMap.value[item] && AITStore.customParamMap[item]) {
        delete AITStore.customParamMap[item]
      }
    })
  }

  // 删除订阅包
  const deleteSubscribedPackages = (deletedSatelliteId: string[]) => {
    if (Object.keys(props.customParamMap.value).length > 0) {
      deleteCustomParamMap(deletedSatelliteId)
      return
    }

    deletedSatelliteId.forEach((item) => {
      const _pkgId =
        AITStore.selectedPackages.find((e) => e.pkgCode == props.win.value)
          ?.pkgId[item] || ''

      packId.value = packId.value.filter((i) => i != _pkgId)

      if (
        AITStore.subscribedPackages[item] &&
        Array.isArray(AITStore.subscribedPackages[item])
      ) {
        if (_pkgId) {
          if (AITStore.subscribedPackages[item].includes(_pkgId)) {
            AITStore.subscribedPackages[item] = AITStore.subscribedPackages[
              item
            ].filter((i) => i != _pkgId)
          }
        } else {
          console.error('未找到包Id', {
            satelliteId: item,
            pkgCode: props.win.value,
          })
        }
      }
    })
  }

  // 监听卫星选择变化
  const isFirst = ref(true)
  watch(
    [() => appStore.satelliteMultiSelectList],
    () => {
      if (isFirst.value) {
        setTimeout(() => {
          checkAll.value = true
          changeAll()
        }, 200)
      }
    },
    {
      immediate: true,
    }
  )

  watch([() => props.checkedSatellite.value], (newVal, oldVal) => {
    const _newVal = newVal.flat()
    const _oldVal = oldVal.flat()

    // 判断是新增
    if (_newVal.length > _oldVal.length) {
      // 新增
      const newSatelliteId = _newVal.filter((item) => !_oldVal.includes(item))
      addSubscribedPackages(newSatelliteId)
    } else {
      // 删除
      const deletedSatelliteId = _oldVal.filter(
        (item) => !_newVal.includes(item)
      )
      deleteSubscribedPackages(deletedSatelliteId)
    }

    // 根据是否有自定义参数，触发不同的事件
    if (Object.keys(props.customParamMap.value).length > 0) {
      Bus.$emit('changeCustomParams')
    } else {
      Bus.$emit('changeSubscribedPackages')
    }
  })

  // 监听当前包变化
  let timer: any
  watch(
    [() => AITStore.selectedPackages, () => appStore.satelliteMultiSelectList],
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        currentPack.value = AITStore.selectedPackages.find(
          (item) => item.pkgCode == props.win.value
        )
      }, 100)
    },
    {
      deep: true,
      immediate: true,
    }
  )

  // 全选/取消全选
  const changeAll = () => {
    isIndeterminate.value = false
    nextTick(() => {
      if (checkAll.value) {
        props.checkedSatellite.value = selectedSatelliteList.value.map(
          (i) => i.id
        )
      } else {
        props.checkedSatellite.value = []
      }
    })
  }

  // 监听selectedSatelliteList变化，如果有新增的卫星且全选开启，则自动选中
  watch(
    () => selectedSatelliteList.value,
    (newVal, oldVal) => {
      if (checkAll.value) {
        changeAll()
      }
    }
  )

  // 处理复选框变化
  const handleCheckedCitiesChange = (value: any[]) => {
    const checkedCount = value.length
    checkAll.value = checkedCount === selectedSatelliteList.value.length
    isIndeterminate.value =
      checkedCount > 0 && checkedCount < selectedSatelliteList.value.length
  }

  return {
    packId,
    satelliteToPackId,
    selectedSatelliteList,
    currentPack,
    checkAll,
    isIndeterminate,
    changeAll,
    handleCheckedCitiesChange,
  }
}
