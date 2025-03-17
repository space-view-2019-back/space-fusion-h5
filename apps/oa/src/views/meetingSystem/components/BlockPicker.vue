<template>
  <div class="time-slot-picker w-full rounded border border-gray-300">
    <!-- 头部Tab -->
    <div class="date-tabs flex border-b border-gray-300">
      <div
        v-for="(tab, index) in dateTabs"
        :key="index"
        class="tab-item flex-1 cursor-pointer py-2 text-center text-[#000] hover:text-[#000]"
        :class="{
          'border-b-2 border-blue-500 font-bold text-blue-500':
            selectedTabIndex === index,
        }"
        @click="selectTab(index)"
      >
        {{ tab.label }}
      </div>
      <div class="tab-item flex-1 py-2 text-center">
        <DatePicker
          v-model="selectedDate"
          type="date"
          placeholder="选择日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          :disabled-date="disabledDate"
          @change="onDateSelected"
          size="small"
          class="w-full"
        />
      </div>
    </div>

    <!-- 时间表格 -->
    <div class="time-grid">
      <!-- 小时列表头部 -->
      <div class="grid grid-cols-16 border-b border-gray-200">
        <div
          v-for="hour in hours"
          :key="hour"
          class="hour-cell py-1 text-center text-xs text-gray-600"
        >
          {{ hour }}:00
        </div>
      </div>

      <!-- 时间槽格子 -->
      <div class="time-slots">
        <div
          v-for="row in 4"
          :key="row"
          class="grid grid-cols-16 border-b border-gray-200"
        >
          <div
            v-for="(hour, hourIndex) in hours"
            :key="`${row}-${hour}`"
            class="time-slot relative h-12 cursor-pointer border-r border-gray-200"
            :class="getTimeSlotClass(row, hourIndex)"
            @click="onTimeSlotClick(row, hourIndex)"
          >
            <div
              v-if="isTimeSlotBeginning(row, hourIndex)"
              class="absolute inset-0 flex items-center justify-center"
            >
              <span class="text-xs font-bold">开始</span>
            </div>
            <div
              v-else-if="isTimeSlotEnding(row, hourIndex)"
              class="absolute inset-0 flex items-center justify-center"
            >
              <span class="text-xs font-bold">结束</span>
            </div>
            <div
              v-else-if="ifFormerly(row, hourIndex)"
              class="flex h-full w-full cursor-no-drop items-center justify-center bg-[#f3f4f6] text-[#ccc]"
            >
              --
            </div>
          </div>
        </div>
      </div>

      <!-- 底部小时标签 -->
      <div class="grid grid-cols-16 pt-1">
        <div
          v-for="hour in hours"
          :key="`bottom-${hour}`"
          class="hour-cell py-1 text-center text-xs text-gray-600"
        >
          {{ hour + 1 }}:00
        </div>
      </div>
    </div>

    <!-- 当前选择的时间段展示 -->
    <div
      class="selected-time-range p-3 text-center font-medium text-gray-700"
      v-if="hasSelectedTimeRange"
    >
      选择时间: {{ formatSelectedTimeRange }}
    </div>
  </div>
</template>

<script setup>
import dayjs from 'dayjs'

import { computed, onMounted, ref, watch } from 'vue'

import { DatePicker } from '@monorepo/ui'

// 定义 props
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ start: '', end: '' }),
  },
  minTime: {
    type: String,
    default: '08:00',
  },
  maxTime: {
    type: String,
    default: '23:00',
  },
  timeStep: {
    type: Number,
    default: 15,
  },
})

// 定义 emit
const emit = defineEmits([
  'update:modelValue',
  'selection-change',
  'start-change',
  'end-change',
])

// 生成小时列表
const hours = Array.from({ length: 16 }, (_, i) => i + 8) // 8:00 到 23:00

// 生成时间列表

// 日期选项卡
const dateTabs = [
  { label: '今天', date: dayjs().format('YYYY-MM-DD') },
  { label: '明天', date: dayjs().add(1, 'day').format('YYYY-MM-DD') },
  { label: '后天', date: dayjs().add(2, 'day').format('YYYY-MM-DD') },
]

// 当前选择的选项卡
const selectedTabIndex = ref(0)
const selectedDate = ref(dateTabs[0].date)

// 时间选择状态
const selectionState = ref('idle') // 'idle', 'selecting-start', 'selecting-end'
const startSlot = ref(null)
const endSlot = ref(null)
const selectedTimeSlots = ref([])

// 监听 modelValue 变化，实现回显
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue && newValue.start && newValue.end) {
      setTimeRange(newValue.start, newValue.end)
    }
  },
  { deep: true, immediate: true }
)

// 禁用过去的日期
const disabledDate = (time) => {
  return time.getTime() < dayjs().startOf('day').valueOf()
}

// 选择选项卡
const selectTab = (index) => {
  selectedTabIndex.value = index
  selectedDate.value = dateTabs[index].date
  resetSelection()
}

// 日期选择事件
const onDateSelected = () => {
  selectedTabIndex.value = -1 // 自定义日期不在预设选项卡中
  resetSelection()
}

// 检查时间槽是否已过期不可选择
const isTimeSlotDisabled = (row, hourIndex) => {
  const slotHour = hours[hourIndex]
  const slotMinute = (row - 1) * 15 // 每行间隔15分钟

  // 如果是今天且时间已过，则禁用
  if (selectedDate.value === dateTabs[0].date) {
    const now = dayjs()
    const slotTime = dayjs(
      `${selectedDate.value} ${slotHour.toString().padStart(2, '0')}:${slotMinute.toString().padStart(2, '0')}`
    )
    return slotTime.isBefore(now)
  }

  return false
}

// 获取时间槽的样式类
const getTimeSlotClass = (row, hourIndex) => {
  const isDisabled = isTimeSlotDisabled(row, hourIndex)
  const slotKey = `${row}-${hourIndex}`
  const isSelected = selectedTimeSlots.value.includes(slotKey)

  return {
    'bg-gray-200 cursor-not-allowed': isDisabled,
    'bg-green-400': isSelected,
  }
}

// 检查是否是开始时间槽
const isTimeSlotBeginning = (row, hourIndex) => {
  return startSlot.value === `${row}-${hourIndex}`
}

// 检查是否是结束时间槽
const isTimeSlotEnding = (row, hourIndex) => {
  return endSlot.value === `${row}-${hourIndex}`
}

// 检查是否是当前时间之前的时间槽
const ifFormerly = (row, hourIndex) => {
  console.log({
    row,
    hourIndex,
    hours,
    selectedDate: selectedDate.value,
    format: dayjs().format('YYYY-MM-DD'),
  })

  const currentHour = dayjs().hour() // 当前小时
  const currentMinute = dayjs().minute() // 当前分钟
  const slotHour = parseInt(hours[hourIndex]) // 小时
  const slotMinute = (row - 1) * 15 // 每行间隔15分钟

  return (
    selectedDate.value === dayjs().format('YYYY-MM-DD') &&
    (slotHour < currentHour ||
      (slotHour === currentHour && slotMinute < currentMinute))
  )
}

// 点击时间槽
const onTimeSlotClick = (row, hourIndex) => {
  const slotKey = `${row}-${hourIndex}`

  // 如果点击的时间槽已禁用，则不做任何操作
  if (isTimeSlotDisabled(row, hourIndex)) {
    return
  }

  // 如果没有选择开始时间，则设置开始时间
  if (selectionState.value === 'idle' || !startSlot.value) {
    startSlot.value = slotKey
    endSlot.value = null
    selectedTimeSlots.value = [slotKey]
    selectionState.value = 'selecting-start'

    // 触发开始时间变更事件
    const startTime = getTimeFromSlot(slotKey)
    emit('start-change', `${selectedDate.value} ${startTime}`)
  }
  // 已有开始时间，现在设置结束时间
  else if (selectionState.value === 'selecting-start') {
    const startRow = parseInt(startSlot.value.split('-')[0])
    const startHourIndex = parseInt(startSlot.value.split('-')[1])
    const endRow = row
    const endHourIndex = hourIndex

    // 如果点击时间早于开始时间，则将当前点击作为开始时间，原开始时间作为结束时间
    if (
      endHourIndex < startHourIndex ||
      (endHourIndex === startHourIndex && endRow < startRow)
    ) {
      // 交换开始和结束时间
      endSlot.value = startSlot.value
      startSlot.value = slotKey
    } else {
      // 正常设置结束时间
      endSlot.value = slotKey
    }

    selectionState.value = 'selecting-end'

    // 计算所有选中的时间槽
    updateSelectedTimeSlots()

    // 更新绑定值并触发事件
    updateModelValue()
  }
  // 已有开始和结束时间，重新开始选择
  else if (selectionState.value === 'selecting-end') {
    startSlot.value = slotKey
    endSlot.value = null
    selectedTimeSlots.value = [slotKey]
    selectionState.value = 'selecting-start'

    // 触发开始时间变更事件
    const startTime = getTimeFromSlot(slotKey)
    emit('start-change', `${selectedDate.value} ${startTime}`)
    // 清空结束时间
    emit('update:modelValue', {
      start: `${selectedDate.value} ${startTime}`,
      end: '',
    })
  }
}

// 更新所有选中的时间槽
const updateSelectedTimeSlots = () => {
  if (!startSlot.value || !endSlot.value) return

  const startRow = parseInt(startSlot.value.split('-')[0])
  const startHourIndex = parseInt(startSlot.value.split('-')[1])
  const endRow = parseInt(endSlot.value.split('-')[0])
  const endHourIndex = parseInt(endSlot.value.split('-')[1])

  // 确保开始时间在结束时间之前
  let minHourIndex = Math.min(startHourIndex, endHourIndex)
  let maxHourIndex = Math.max(startHourIndex, endHourIndex)
  let minRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? startRow
        : Math.min(startRow, endRow)
      : endRow
  let maxRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? endRow
        : Math.max(startRow, endRow)
      : startRow

  selectedTimeSlots.value = []
  for (let h = minHourIndex; h <= maxHourIndex; h++) {
    for (let r = 1; r <= 4; r++) {
      // 对于开始小时，只选择开始行及之后的行
      if (h === minHourIndex && r < minRow) continue
      // 对于结束小时，只选择结束行及之前的行
      if (h === maxHourIndex && r > maxRow) continue
      // 如果槽被禁用，则不选择
      if (isTimeSlotDisabled(r, h)) continue

      selectedTimeSlots.value.push(`${r}-${h}`)
    }
  }
}

// 从时间槽获取时间字符串 (格式：HH:mm)
const getTimeFromSlot = (slotKey) => {
  const [row, hourIndex] = slotKey.split('-').map(Number)
  const hour = hours[hourIndex]
  const minute = (row - 1) * 15

  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

// 更新模型值
const updateModelValue = () => {
  if (!startSlot.value || !endSlot.value) return

  const startTime = getTimeFromSlot(startSlot.value)
  const endTime = getTimeFromSlot(endSlot.value)

  const startDateTime = `${selectedDate.value} ${startTime}`
  const endDateTime = `${selectedDate.value} ${endTime}`

  // 更新v-model
  emit('update:modelValue', { start: startDateTime, end: endDateTime })

  // 触发事件
  emit('selection-change', formatSelectedTimeRange.value)
  emit('start-change', startDateTime)
  emit('end-change', endDateTime)
}

// 设置时间范围 (用于回显)
const setTimeRange = (start, end) => {
  if (!start || !end) return

  try {
    // 解析开始和结束时间
    const startDate = dayjs(start)
    const endDate = dayjs(end)

    // 确保日期相同
    if (!startDate.isSame(endDate, 'day')) {
      console.error('开始和结束时间必须在同一天')
      return
    }

    // 设置日期
    const dateStr = startDate.format('YYYY-MM-DD')
    selectedDate.value = dateStr

    // 根据日期更新选项卡
    const today = dayjs().format('YYYY-MM-DD')
    const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD')
    const dayAfterTomorrow = dayjs().add(2, 'day').format('YYYY-MM-DD')

    if (dateStr === today) {
      selectedTabIndex.value = 0
    } else if (dateStr === tomorrow) {
      selectedTabIndex.value = 1
    } else if (dateStr === dayAfterTomorrow) {
      selectedTabIndex.value = 2
    } else {
      selectedTabIndex.value = -1 // 自定义日期
    }

    // 计算开始时间槽
    const startHour = startDate.hour()
    const startMinute = startDate.minute()
    const startHourIndex = startHour - 8 // 8点对应索引0
    const startRow = Math.floor(startMinute / 15) + 1 // 将分钟转换为行号

    // 计算结束时间槽
    const endHour = endDate.hour()
    const endMinute = endDate.minute()
    const endHourIndex = endHour - 8
    const endRow = Math.floor(endMinute / 15) + 1

    // 设置开始和结束时间槽
    startSlot.value = `${startRow}-${startHourIndex}`
    endSlot.value = `${endRow}-${endHourIndex}`
    selectionState.value = 'selecting-end'

    // 更新选中的所有时间槽
    updateSelectedTimeSlots()
  } catch (error) {
    console.error('设置时间范围出错:', error)
  }
}

// 重置选择
const resetSelection = () => {
  selectionState.value = 'idle'
  startSlot.value = null
  endSlot.value = null
  selectedTimeSlots.value = []

  // 清空v-model
  emit('update:modelValue', { start: '', end: '' })
}

// 计算当前是否有选择时间段
const hasSelectedTimeRange = computed(() => {
  return startSlot.value && endSlot.value
})

// 格式化选择的时间段用于显示
const formatSelectedTimeRange = computed(() => {
  if (!startSlot.value || !endSlot.value) return ''

  const startRow = parseInt(startSlot.value.split('-')[0])
  const startHourIndex = parseInt(startSlot.value.split('-')[1])
  const startHour = hours[startHourIndex]
  const startMinute = (startRow - 1) * 15

  const endRow = parseInt(endSlot.value.split('-')[0])
  const endHourIndex = parseInt(endSlot.value.split('-')[1])
  const endHour = hours[endHourIndex]
  const endMinute = (endRow - 1) * 15

  const formattedStart = `${selectedDate.value} ${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}`
  const formattedEnd = `${selectedDate.value} ${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`

  return `${formattedStart} - ${formattedEnd}`
})

// 提供给父组件的方法和属性
defineExpose({
  getSelectedTimeRange: () => formatSelectedTimeRange.value,
  resetSelection,
  setTimeRange,
})

// 初始化
onMounted(() => {
  // 如果有初始值则设置
  if (props.modelValue && props.modelValue.start && props.modelValue.end) {
    setTimeRange(props.modelValue.start, props.modelValue.end)
  }
})
</script>

<style scoped>
.grid-cols-16 {
  display: grid;
  grid-template-columns: repeat(16, minmax(0, 1fr));
}

.time-slot {
  min-height: 2.5rem;
}

.time-slot:hover:not(.cursor-not-allowed) {
  background-color: rgb(92 219 92 / 30%);
}
</style>
