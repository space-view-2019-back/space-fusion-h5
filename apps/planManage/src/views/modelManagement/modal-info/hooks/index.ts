import { getModelListApi } from '@planManage/api/model/index'
import EventBus from '@planManage/utils/EventBus'

export const useGetModalList = () => {
  const formData = reactive({
    name: '',
    area: '',
    code: '',
    status: '',
    launchResult: null,
  })

  onMounted(() => {
    getData()
  })

  const timer = ref<any>(null)
  watch(
    [() => formData],
    () => {
      clearTimeout(timer.value)
      timer.value = setTimeout(() => {
        getData()
      }, 500)
    },
    { deep: true }
  )

  const getData = async () => {
    EventBus.$emit('loading', true)
    try {
      const res = await getModelListApi(formData)
      if (res.success) {
        EventBus.$emit('modelList', res.info)
      }
    } catch (error) {
      console.log(error)
    } finally {
      EventBus.$emit('loading', false)
    }
  }

  return {
    formData,
    getData,
  }
}
