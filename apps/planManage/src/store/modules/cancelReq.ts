import { ref } from 'vue'

import { defineStore } from 'pinia'

// 使用setup模式定义
export const cancelReq = defineStore('cancelHttp', () => {
  //定义表 记录当前正在执行的请求
  const cancelList = ref<any>([])

  //向表中 添加正在执行的请求
  function editCancelList(val: any) {
    cancelList.value.push(val)
  }

  //向表中删除已执行完的请求
  function deleteCancelList(markIndex: any) {
    cancelList.value.splice(markIndex, 1)
  }

  //对表中所有请求进行取消操作，并将表置空
  function clearCancelList() {
    cancelList.value.forEach((item: any) => {
      item.cancel()
    })
    cancelList.value = []
  }

  return { cancelList, editCancelList, deleteCancelList, clearCancelList }
})
