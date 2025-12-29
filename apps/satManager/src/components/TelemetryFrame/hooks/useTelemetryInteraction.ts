import { ref } from 'vue'

export const useTelemetryInteraction = (props: any, emit: any) => {
  const isPlanSelectDialogVisible = ref(false)

  const showPlanSelectDialog = () => {
    if (!props.isPlanSelect) {
      return
    }
    isPlanSelectDialogVisible.value = true
  }

  const handlePlanSelected = (plan: any) => {
    console.log(plan, 'plan')
    emit('plan-selected', plan)
    isPlanSelectDialogVisible.value = false
  }

  const onStationChange = (value: any) => {
    console.log(value, 'value')
    emit('station-selected', value)
  }

  return {
    isPlanSelectDialogVisible,
    showPlanSelectDialog,
    handlePlanSelected,
    onStationChange,
  }
}
