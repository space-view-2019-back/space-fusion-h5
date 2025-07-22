import { onMounted, ref, shallowRef } from 'vue'

import { recursiveTree } from '@monorepo/utils'

import { getLevelDictListApi } from '@/api/exam'
import { DictTypeEnum } from '@/api/exam/types'
import { getUserSelectList } from '@/api/sat-basic/UserModel'

export const useHooks = () => {
  /**
   * 用户下拉列表
   */
  const userSelect = ref<any[]>([])
  const userSelectMap = shallowRef<Record<string, string>>({})
  const userSelectList = async () => {
    const res = await getUserSelectList()
    if (res.status) {
      userSelect.value = res.info
      const _map: Record<string, string> = {}
      recursiveTree(res.info as any, (item: any) => {
        _map[item.value] = item.label
      })
      userSelectMap.value = _map
    }
  }

  /**
   * 课程分类
   */
  const courseClassifyList = ref<any[]>([])
  const courseClassifyMap = shallowRef<Record<string, string>>({})
  const getCourseClassifyList = async () => {
    const { status, info } = await getLevelDictListApi(DictTypeEnum.COURSE_TYPE)
    if (status) {
      courseClassifyList.value = info
      const _map: Record<string, string> = {}
      recursiveTree(info as any, (item: any) => {
        _map[item.id] = item.name
      })
      courseClassifyMap.value = _map
    }
  }

  /**
   * 培训分类
   */
  const trainingClassifyList = ref<any[]>([])
  const trainingClassifyMap = shallowRef<Record<string, string>>({})
  const getTrainingClassifyList = async () => {
    const { status, info } = await getLevelDictListApi(
      DictTypeEnum.TRAINING_TYPE
    )
    if (status) {
      trainingClassifyList.value = info
      const _map: Record<string, string> = {}
      recursiveTree(info as any, (item: any) => {
        _map[item.id] = item.name
      })
      trainingClassifyMap.value = _map
    }
  }

  return {
    userSelect,
    userSelectMap,
    userSelectList,
    courseClassifyList,
    courseClassifyMap,
    getCourseClassifyList,
    trainingClassifyList,
    trainingClassifyMap,
    getTrainingClassifyList,
  }
}
