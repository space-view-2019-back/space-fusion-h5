<template>
  <div class="CalendarView-main">
    <div class="content" v-if="workingHoursStore.isShowWorkingHours">
      <div class="px-[20px] py-[20px]">
        <div class="flex items-center gap-[8px]">
          <!-- 责任人 -->
          <FormLabel
            label="用户"
            pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          >
            <div
              class="user-select-input user relative !bg-(--fill-base)"
              @click="showLeaderSelectFun"
            >
              <span
                v-if="searchForm.leader && searchForm.leader.length > 0"
                class="flex items-center gap-2"
              >
                <span
                  v-for="(item, index) in searchForm.leader"
                  :key="item.name"
                >
                  <Tag
                    effect="plain"
                    :type="item.type"
                    size="small"
                    v-if="index < 2"
                  >
                    {{ item.name }}
                  </Tag>
                  <span v-if="index === 2">
                    <Tag effect="plain" type="primary" size="small">
                      +{{ searchForm.leader.length - 2 }}
                    </Tag>
                  </span>
                </span>
              </span>
              <span v-else class="text-(--text-placeholder)">请选择用户</span>

              <div
                class="cancel-icon transform-translate-y-1/2 absolute top-[50%] right-[10px] cursor-pointer"
                @click.stop="clearLeader"
              >
                <svg-icon
                  class="top-1 scale-[1.3]"
                  icon-class="cancel"
                  size="11px"
                  color="#8e8e8e"
                />
              </div>
            </div>
          </FormLabel>

          <div class="working-hours">月总工时: {{ workTimeTotal }}</div>
          <div class="working-hours">日均工时: {{ workTimeAvg }}</div>

          <div class="set-date">
            <UseSelect
              :options="yearOptions"
              :value="currentYear"
              :min="2023"
              :max="systemYear"
              @change-value="changeYearValue"
            />
            <UseSelect
              :options="monthOptions"
              :value="currentMonth"
              @change-value="changeMonthValue"
            />
            <Button
              class="ml-2"
              style="color: var(--text-primary)"
              @click="backCurrentDay"
            >
              返回今日
            </Button>
          </div>
        </div>

        <el-calendar v-model="calendarValue" id="calendar">
          <template #date-cell="{ data }">
            <div
              class="calendar-content"
              :class="[
                { weekend: isWeekend(data.day) },
                { 'is-selected-day': data.day == userTargetTime },
              ]"
              @click.stop="clickDay(data)"
            >
              <div class="content">
                <div class="calendar-day">
                  <div class="day">
                    {{ data.day.split('-').slice(2).join('-') }}
                  </div>

                  <!-- 工作日 -->
                  <div class="tag current" v-if="data.day == currentTime">
                    今
                  </div>

                  <div v-else>
                    <!-- 工作日 -->
                    <!-- <div class="tag" v-if="getDayCode(data.day) == 0">日</div> -->

                    <!-- 节假日 -->
                    <div class="tag" v-if="getDayCode(data.day) == 1">休</div>

                    <!-- 调休日（上班 -->
                    <div
                      class="tag work-overtime"
                      v-if="getDayCode(data.day) == 3"
                    >
                      班
                    </div>
                  </div>
                </div>
                <div
                  class="calendar-events"
                  v-if="getEvens(data.day).length < 3"
                >
                  <div
                    class="event primary"
                    v-for="(item, index) in getEvens(data.day)"
                    :key="index"
                  >
                    <span v-if="data.type != 'next-month'">
                      {{ item.name }}
                    </span>
                    <span class="hours" v-if="data.type != 'next-month'">
                      {{ item.workTime }}h
                    </span>
                  </div>
                </div>

                <div class="calendar-events" v-else>
                  <el-popover
                    popper-class="popper-calendar-events"
                    placement="right-end"
                    trigger="hover"
                    :teleported="false"
                  >
                    <div
                      class="event primary"
                      v-for="(item, index) in getEvens(data.day)"
                      :key="index"
                    >
                      <span v-if="data.type != 'next-month'">
                        {{ item.name }}
                      </span>
                      <span class="hours" v-if="data.type != 'next-month'">
                        {{ item.workTime }}h
                      </span>
                    </div>
                    <template #reference>
                      <div class="event-list">
                        <div
                          class="event primary"
                          v-for="(item, index) in getEvens(data.day)"
                          :key="index"
                        >
                          <span v-if="data.type != 'next-month'">
                            {{ item.name }}
                          </span>
                          <span class="hours" v-if="data.type != 'next-month'">
                            {{ item.workTime }}h
                          </span>
                        </div>
                      </div>
                    </template>
                  </el-popover>
                </div>

                <div class="calendar-day-footer" v-if="dayDetailMap[data.day]">
                  <span
                    :class="[
                      getInputType(data.day),
                      { 'input-type': getInputType(data.day) },
                    ]"
                  ></span>
                  <span v-if="data.type != 'next-month'">
                    共 {{ dayDetailMap[data.day].workTimeTotal }}h
                  </span>
                  <span v-else>共 0h</span>
                </div>
              </div>
            </div>
          </template>
        </el-calendar>
      </div>

      <div class="set-working-hours">
        <SetWorkingHours
          :user-target-time="userTargetTime || ''"
          :user-id="queryParams.user"
          @change="getWorkTimeRecordTotal"
          :day-detail-map="dayDetailMap"
          :system-time="systemTime"
        />
      </div>
    </div>

    <!-- 分类配置 -->
    <div class="setting" v-else-if="workingHoursStore.isShowClassifySetting">
      <Classification />
    </div>

    <!-- 导出 -->
    <div v-else class="setting">
      <Export :dept-list="deptList" />
    </div>

    <UserSelect
      v-model:visible="showLeaderSelect"
      :height="500"
      class="w-0"
      :options="workingHoursStore.userSelect"
      :is-mobile="false"
      :model-value="leaderId"
      :show-confirm="true"
      userDialogTitle="责任人"
      @confirm="handleLeaderConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  Button,
  DatePicker,
  Dialog,
  FormItem,
  FormLabel,
  Input,
  Popconfirm,
  SelectV2,
  Tag,
  UserSelect,
} from '@monorepo/ui'

import {
  deptSelectList,
  workTimeRecordTotal,
} from '@/api/workingHoursFilling/index'
import { DeptSelectListRES } from '@/api/workingHoursFilling/types'
import { getTagUserList } from '@/hooks'
import { useUserStore, useWorkingHours } from '@/store'
import DateUtils from '@/utils/dateUtil'
import EvenBus from '@/utils/eventbus'
import eventbus from '@/utils/eventbus'
import { useOptions } from '@/views/flow/hooks/useOptionsList'

import Classification from './components/Classification.vue'
import Export from './components/Export.vue'
import SetWorkingHours from './components/SetWorkingHours.vue'
import UseSelect from './components/UseSelect.vue'
import { week, WorkInputType } from './enum/index'

const workingHoursStore = useWorkingHours()
const User = useUserStore()
workingHoursStore.setIsShowWorkingHours(true)
const queryParams = ref<{ user: string }>({
  user: '',
})

onMounted(() => {
  eventbus.$on('selectUser', (value: string) => {
    queryParams.value.user = value
  })
})
onBeforeUnmount(() => {
  eventbus.$off('selectUser')
})

const searchForm = ref<{
  leader: any[]
  dept: string
}>({
  leader: [],
  dept: '',
})
const leaderId = ref('')
const clearLeader = () => {
  searchForm.value.leader = []
  leaderId.value = ''
}
const showLeaderSelect = ref(false)
const showLeaderSelectFun = () => {
  showLeaderSelect.value = true
}
const handleLeaderConfirm = (value: string) => {
  eventbus.$emit('selectUser', value)
  searchForm.value.leader = getTagUserList(value)
  leaderId.value = value
  showLeaderSelect.value = false
}

const calendarValue = ref(new Date())
// 当前时间
const currentTime = ref()
// 用户点击日期
const userTargetTime = ref<string>()
// 系统年
const systemYear = new Date().getFullYear()

const setWeek = () => {
  const weekList = document.querySelectorAll('.el-calendar-table th')
  if (!weekList.length) {
    return setTimeout(() => {
      setWeek()
    }, 10)
  }

  weekList.forEach((item, index) => {
    item.innerHTML = week[index]
  })
}

onMounted(() => {
  setWeek()
  setDayHeight()
  backCurrentDay()
  window.addEventListener('resize', () => {
    setDayHeight()
  })
  document.getElementById('calendar')?.addEventListener('click', () => {
    setDayHeight()
  })

  getWorkTimeRecordTotal()
  getDeptSelectList()
})

watch([() => workingHoursStore.isShowWorkingHours], () => {
  if (workingHoursStore.isShowWorkingHours) {
    nextTick(() => {
      setWeek()
      setDayHeight()
    })
  }
})

onBeforeUnmount(() => {
  workingHoursStore.setIsShowExport(false)
  workingHoursStore.setClassifySetting(false)
  workingHoursStore.setIsShowWorkingHours(false)
})

const isWeekend = (day: string): boolean => {
  const givenDate = new Date(day).getDay()
  if (givenDate == 6 || givenDate == 0) {
    return true
  }
  return false
}

const deptList = ref<DeptSelectListRES[]>([])
const getDeptSelectList = async () => {
  const res = await deptSelectList()
  deptList.value = res.info
  workingHoursStore.setUserSelect(res.info)
}

/**
 * 填写状态
 */
const getInputType = (day: string): string => {
  if (!dayDetailMap.value[day]) {
    return ''
  }
  return WorkInputType[dayDetailMap.value[day].inputType]
}

const getEvens = (
  day: string,
  showType: 'list' | 'popper' = 'popper'
): any[] => {
  if (!dayDetailMap.value[day]) {
    return []
  }
  if (dayDetailMap.value[day].detailList.length > 3 && showType == 'list') {
    return dayDetailMap.value[day].detailList.slice(0, 3)
  }
  return dayDetailMap.value[day].detailList
}

const getDayCode = (day: string): number => {
  if (!dayDetailMap.value[day]) {
    return -1
  }
  return dayDetailMap.value[day].dayCode
}

const setDayHeight = () => {
  const mainHeight =
    document.querySelector('.CalendarView-main')?.clientHeight || 0

  if (!mainHeight) {
    setTimeout(() => {
      setDayHeight()
    }, 10)
  }

  const length = document.querySelectorAll(
    '.el-calendar-table .el-calendar-table__row'
  ).length

  const boxHeight = (mainHeight - 54 - 80) / length
  document
    .querySelectorAll('.el-calendar__body .el-calendar-day')
    .forEach((item: any) => {
      item.style.height = `${boxHeight}px`
    })
}

/**
 * 设置分类树
 */
const visible = ref(false)
EvenBus.$on('showSetClassification', () => {
  visible.value = true
})
EvenBus.$on('backWorkingHours', () => {
  visible.value = false
})

/**
 * 获取年选择项
 */
const yearOptions = ref<{ label: number; value: number }[]>([])
const currentYear = ref(0)
function getYearPicker() {
  const year = new Date().getFullYear() // 获取当前年份
  currentYear.value = year
  for (let i = year - 30; i <= year + 30; i++) {
    if (i > 2022 && i <= year) {
      yearOptions.value.push({ label: i, value: i })
    }
  }
}
getYearPicker()
const changeYearValue = (year: number) => {
  currentYear.value = year
  nextTick(() => {
    setDayHeight()
  })
}

/**
 * 获取月份选项
 */
const monthOptions = ref<{ label: string; value: number }[]>([])
const currentMonth = ref(0)
const getMonth = () => {
  const month = new Date().getMonth() + 1 // 获取当前年份
  currentMonth.value = month
  for (let i = 1; i <= 12; i++) {
    monthOptions.value.push({ label: i + '月', value: i })
  }
}
getMonth()
const changeMonthValue = (month: number) => {
  currentMonth.value = month
  nextTick(() => {
    setDayHeight()
  })
}

/**
 * 返回今日
 */
const systemTime = ref<string>('')
const backCurrentDay = () => {
  const year = new Date().getFullYear() // 获取当前年份
  currentYear.value = year
  const month = new Date().getMonth() + 1 // 获取当前年份
  currentMonth.value = month
  calendarValue.value = new Date()
  userTargetTime.value = DateUtils.formatByDefault(new Date()).split(' ')[0]
  systemTime.value = DateUtils.formatByDefault(new Date()).split(' ')[0]
  nextTick(() => {
    setDayHeight()
  })
}

/**
 * 获取填报统计(月)
 */
const dayDetailMap = ref<any>({})
const workTimeAvg = ref<number>(0)
const workTimeTotal = ref<number>(0)
const dayDetailMapKey = ref<string[]>([])
const getWorkTimeRecordTotal = async () => {
  const date = new Date()
  const time = DateUtils.formatByDefault(date).split(' ')[0]
  currentTime.value = time
  const month =
    String(currentMonth.value).length > 1
      ? currentMonth.value
      : `0${currentMonth.value}`
  const query: any = {
    date: `${currentYear.value}-${month}-01`,
  }

  if (!queryParams.value.user) {
    query['userId'] = User.userInfo!.userId
  } else {
    query['userId'] = queryParams.value.user
  }

  calendarValue.value = new Date(query.date)
  // 获取当月的工时统计
  dayDetailMapKey.value.push(query.date)
  const res = await workTimeRecordTotal(query)

  if (!res.status) {
    return
  }

  res.info.dayDetailList.forEach((item: any) => {
    dayDetailMap.value[item.workDate] = item
  })

  workTimeTotal.value = res.info.workTimeTotal || 0
  workTimeAvg.value = res.info.workTimeAvg || 0
  if (String(workTimeAvg.value).indexOf('.') > -1) {
    workTimeAvg.value = Number(String(workTimeAvg.value.toFixed(3)))
  }

  // 获取上一个月的工时统计
  prevTotal(query)

  // 获取下一个月的工时统计
  nextTotal(query)
}

/**
 * 获取上一个月的工时统计
 */
const prevTotal = (query: any) => {
  setTimeout(async () => {
    if (currentMonth.value == 1) {
      query.date = `${currentYear.value - 1}-12-01`
    } else {
      const month =
        currentMonth.value > 10
          ? currentMonth.value - 1
          : `0${currentMonth.value - 1}`
      query.date = `${currentYear.value}-${month}-01`
    }

    dayDetailMapKey.value.push(query.date)
    const prevRes = await workTimeRecordTotal(query)
    prevRes.info.dayDetailList.forEach((item: any) => {
      dayDetailMap.value[item.workDate] = item
    })
  }, 1)
}

/**
 * 获取下一个月的工时统计
 */
const nextTotal = (query: any) => {
  setTimeout(async () => {
    if (currentMonth.value == 12) {
      if (currentYear.value + 1 > systemYear) return
      query.date = `${currentYear.value + 1}-01-01`
    } else {
      const month =
        currentMonth.value > 8
          ? currentMonth.value + 1
          : `0${currentMonth.value + 1}`
      query.date = `${currentYear.value}-${month}-01`
    }
    dayDetailMapKey.value.push(query.date)
    const nextRes = await workTimeRecordTotal(query)
    nextRes.info.dayDetailList.forEach((item: any) => {
      dayDetailMap.value[item.workDate] = item
    })
  }, 1)
}

watch([() => currentMonth.value, () => currentYear.value], () => {
  getWorkTimeRecordTotal()
})

const clickDay = (data: any) => {
  const [year, month] = data.day.split('-')
  userTargetTime.value = data.day
  currentYear.value = year
  currentMonth.value = Number(month)
  if (String(month)[0] == '0') {
    currentMonth.value = Number(String(month)[1])
  }
  nextTick(() => {
    setDayHeight()
  })
}

const setUser = (ids: string[]) => {
  if (!ids) {
    getWorkTimeRecordTotal()
    return
  }
  if (ids.length != 3) {
    setTimeout(() => {
      queryParams.value.user = []
    }, 10)
    return
  }
  getWorkTimeRecordTotal()
}
</script>

<style scoped lang="scss">
/* 精致完美配色方案 */
:root {
  --btn-primary: #0c419a;
  --calendar-bg: #f0f6ff;
}

:root.dark {
  --btn-primary: #4a8cdf;
  --calendar-bg: #1e3a52;
}

.CalendarView-main {
  position: relative;
  height: 100%;

  background-color: var(--fill-base);

  .working-hours {
    width: 114px;
    height: 28px;
    margin-left: 12px;
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 28px;
    text-align: center;
    color: var(--text-regular);
    background-color: var(--working-hours);
    border-radius: 4px;
  }

  .set-date {
    display: flex;
    flex: 1;
    justify-content: flex-end;

    .el-button {
      height: 28px;
      font-size: 12px;
    }
  }

  .user-select {
    position: absolute;
    top: 22px;
    left: 16px;
    display: flex;
    align-items: center;
    width: calc(100% - 440px);

    .el-form-item__content {
      line-height: 28px;
    }

    .el-form-item--default {
      margin-bottom: 0 !important;

      :deep(.custom-select) {
        height: 28px;
        line-height: 28px;

        label {
          line-height: 14px !important;
        }

        .label-floating {
          top: -7px !important;
        }

        .el-cascader {
          display: block;
        }
      }

      :deep(input) {
        height: 28px;
      }
    }
  }

  .content {
    display: flex;
    align-content: center;
    height: 100%;
  }

  .tiny-calendar-view {
    flex: 1;
  }

  .set-working-hours {
    min-width: 400px;
    height: 100%;
  }

  :deep(.el-dialog__body) {
    padding-bottom: 10px;
  }

  .dialog-footer {
    :deep(.el-button:hover) {
      color: var(--btn-primary);
      background-color: var(--fill-light);
      border-color: transparent;
    }
  }
}

:deep(.tiny-calendar-view) {
  .tiny-calendar-view__header {
    flex-direction: row-reverse;
    justify-content: right;
    width: 100%;
    padding: 20px 0 16px;
    margin-bottom: 0;

    .tiny-radio-group,
    .tiny-calendar-view__tool {
      display: none !important;
    }

    button {
      margin-left: 10px;
    }
  }

  // 隐藏箭头
  .tiny-calendar-view-month__header {
    .header-left,
    .header-right {
      display: none;
    }
  }

  .header-main {
    li {
      flex: 1;
      height: auto !important;
      padding-left: 10px;
      border-left: 1px solid var(--border-dark);

      span {
        font-size: 14px;
        font-style: normal;
        font-weight: 400;
        line-height: normal;
        color: var(--text-placeholder);
      }
    }
  }

  .main-container {
    .date {
      font-size: 16px;
      font-style: normal;
      font-weight: 400;
      line-height: normal;
      color: var(--text-placeholder);
    }
  }
}

:deep(.el-calendar) {
  background-color: var(--fill-base);

  .el-calendar__header {
    border-bottom: 0;
    padding: 0 !important;
    margin-top: 12px;

    .el-calendar__title,
    .el-calendar__button-group {
      display: none;
    }
  }

  .el-calendar-day {
    padding: 0 !important;

    .day {
      font-size: 14px;
      color: var(--text-primary);
    }
  }

  .el-calendar-table__row {
    .prev,
    .next {
      position: relative;

      .calendar-content {
        &::before {
          position: absolute;
          top: 1px;
          left: 1px;
          width: calc(100% - 2px);
          height: calc(100% - 2px);
          content: ' ';
          background-color: var(--fill-light);
        }

        &:hover {
          &::before {
            background-color: var(--fill-light) !important;
          }
        }
      }

      .day {
        color: var(--text-placeholder);
      }
    }

    .is-selected {
      background: none !important;
    }

    .is-today {
      background: var(--fill-light) !important;
    }
  }

  .calendar-content {
    height: 100%;
    padding: 8px;
    padding-bottom: 0 !important;
    border: 1px solid transparent !important;

    &:hover {
      background-color: var(--calendar-bg) !important;
    }

    .content {
      position: relative;
      display: flex;
      flex-direction: column;
    }

    .calendar-day {
      position: relative;
      margin-bottom: 11px;

      .day {
        font-size: 14px;
      }

      .tag {
        position: absolute;
        top: 0;
        right: 0;
        width: 24px;
        height: 24px;
        font-size: 14px;
        font-style: normal;
        font-weight: 400;
        line-height: 24px;
        color: #fff;
        text-align: center;
        background: var(--btn-primary);
        border: 0;
        border-radius: 30px;
        border-radius: 50%;
      }

      .work-overtime {
        background-color: #b33f2e;
      }

      .current {
        background-color: #006755;
      }
    }

    .calendar-events {
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      align-items: center;
      height: 100%;
      overflow-y: auto;

      .event {
        position: relative;
        width: 100%;
        height: 18px;
        padding: 4px 6px;
        padding-right: 28px;
        margin-bottom: 2px;
        overflow: hidden; // 溢出隐藏
        font-size: 10px;
        line-height: 12px;
        text-overflow: ellipsis; // 省略号
        white-space: nowrap; // 强制文本不换行
        border-radius: 4px;

        .hours {
          position: absolute;
          top: 50%;
          right: 6px;
          transform: translateY(-50%);
        }
      }

      .el-tooltip__trigger {
        width: 100% !important;
      }

      .primary {
        color: var(--icon-regular);
        background-color: var(--fill-light);

        .hours {
          color: var(--icon-regular);
        }
      }

      .info {
        color: var(--text-placeholder);
        background-color: var(--fill-light);

        .hours {
          color: var(--text-placeholder);
        }
      }

      .warn {
        color: var(--warning-color);
        background-color: var(--fill-light);

        .hours {
          color: var(--warning-color);
        }
      }
    }

    .popper-calendar-events {
      width: auto !important;
      min-width: 200px;

      .calendar-events {
        overflow-y: hidden;

        .event {
          width: auto !important;
        }
      }

      .event {
        width: 100%;
        margin-bottom: 2px;
      }
    }

    .calendar-day-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 5px;
      margin-top: 5px;
      font-size: 12px;
      font-style: normal;
      font-weight: 700;
      color: var(--primary-color);

      .input-type {
        width: 8px;
        height: 8px;
        background-color: var(--text-placeholder);
        border-radius: 50%;
      }

      .NORMAL {
        background-color: var(--success-color);
      }

      .CANDIDATE {
        background-color: var(--btn-primary);
      }

      .MISSING {
        background-color: var(--error-color);
      }
    }
  }

  .is-selected-day {
    background-color: var(--calendar-bg) !important;
    border: 1px solid var(--btn-primary) !important;

    &::before {
      background-color: var(--fill-light) !important;
    }
  }

  .weekend {
    background-color: var(--fill-light);
  }

  .el-calendar-table {
    th {
      padding-left: 10px;
      font-size: 14px;
      color: var(--text-placeholder);
      text-align: left;
      border: 1px solid var(--border-dark);

      &:nth-child(1),
      &:nth-child(7) {
        background-color: var(--fill-light);
      }
    }
  }

  .el-calendar__body {
    padding: 0 !important;
  }
}

.setting {
  height: 100%;
  padding: 16px;
}

:deep(.def-el-form-item) {
  position: relative;

  .el-form-item__label {
    position: absolute;
    top: -2px;
    left: 20px;
    z-index: 1;
    height: 5px;
    padding: 0 10px;
    font-size: 10px;
    line-height: 5px;
    background-color: var(--fill-light);
  }

  .el-input__wrapper {
    width: 140px;
    height: 28px;
  }
}

.user-select-input {
  width: 180px;
  height: 28px;
  cursor: pointer;
  border: 1px solid var(--form-border);
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  padding: 0 6px;
  display: flex;
  align-items: center;

  &.user {
    .cancel-icon {
      display: none;
    }

    &:hover {
      .cancel-icon {
        display: block;

        &:hover {
          :deep(use) {
            fill: var(--text-primary);
          }
        }
      }
    }
  }
}
</style>
