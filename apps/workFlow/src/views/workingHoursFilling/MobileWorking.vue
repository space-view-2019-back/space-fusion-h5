<template>
  <div class="mobile-working">
    <div class="header">
      <div class="working-hours">
        <div class="month">月总工时: {{ workTimeTotal }}</div>
        <div class="day">日均工时: {{ workTimeAvg }}</div>
      </div>
      <div class="user" v-if="User && User.userInfo">
        <img :src="User.userInfo.avatar" />
        <span>{{ User.userInfo.nickname }}</span>
      </div>
      <img v-else src="@/assets/icons/working-user.svg" />
    </div>
    <div class="select-date">
      <div class="select-box">
        <UseSelect
          :options="yearOptions"
          :value="currentYear"
          :min="2023"
          :max="systemYear"
          @change-value="changeYearValue"
        />
        <UseSelect
          class="month-select"
          :options="monthOptions"
          :value="currentMonth"
          @change-value="changeMonthValue"
        />
      </div>
      <el-button color="#ffffff" @click="backCurrentDay" class="back-day ml-2">
        返回今日
      </el-button>
    </div>

    <div class="working">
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
                <div class="tag current" v-if="data.day == currentTime">今</div>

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
              <div class="events"></div>
              <div class="calendar-day-footer" v-if="dayDetailMap[data.day]">
                <span
                  :class="[
                    getInputType(data.day),
                    { 'input-type': getInputType(data.day) },
                  ]"
                ></span>
                <span v-if="data.type != 'next-month'">
                  {{
                    dayDetailMap[data.day].workTimeTotal > 9999
                      ? '9999+'
                      : dayDetailMap[data.day].workTimeTotal
                  }}h
                </span>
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
</template>

<script setup lang="ts">
import { onBeforeMount, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { workTimeRecordTotal } from '@/api/workingHoursFilling/index'
import { useUserStore } from '@/store'
import DateUtils from '@/utils/dateUtil'
import eventbus from '@/utils/eventbus'

import SetWorkingHours from './components/SetWorkingHours.vue'
import UseSelect from './components/UseSelect.vue'
import { week, WorkInputType } from './enum/index'

const workTimeAvg = ref<number>(100)
const workTimeTotal = ref<number>(20)
// 当前时间
const calendarValue = ref(new Date())
// 用户点击日期
const userTargetTime = ref<string>()
// 系统年
const systemYear = new Date().getFullYear()
const currentTime = ref()
const User = useUserStore()
onBeforeMount(() => {
  if (!User.userInfo) {
    User.getUserInfo()
  }
})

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
}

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
}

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
  backCurrentDay()
  setWeek()
  getWorkTimeRecordTotal()
})

/**
 * 获取填报统计(月)
 */
const dayDetailMap = ref<any>({})
const dayDetailMapKey = ref<string[]>([])
const getWorkTimeRecordTotal = async () => {
  if (!User.userInfo?.id) {
    return
  }
  const date = new Date()
  const time = DateUtils.formatByDefault(date).split(' ')[0]
  currentTime.value = time
  const month =
    String(currentMonth.value).length > 1
      ? currentMonth.value
      : `0${currentMonth.value}`
  const query = {
    date: `${currentYear.value}-${month}-01`,
    userId: User.userInfo?.id,
  }

  calendarValue.value = new Date(query.date)
  const res = await workTimeRecordTotal(query)
  res.info.dayDetailList.forEach((item: any) => {
    dayDetailMap.value[item.workDate] = item
  })
  workTimeTotal.value = res.info.workTimeTotal || 0
  workTimeAvg.value = res.info.workTimeAvg || 0
  if (String(workTimeAvg.value).indexOf('.') > -1) {
    workTimeAvg.value = Number(String(workTimeAvg.value.toFixed(3)))
  }

  // 获取上一个月的工时统计
  if (currentMonth.value == 1) {
    query.date = `${currentYear.value - 1}-12-01`
    query.userId = User.userInfo?.id
  } else {
    const month =
      currentMonth.value > 10
        ? currentMonth.value - 1
        : `0${currentMonth.value - 1}`
    query.date = `${currentYear.value}-${month}-01`
    query.userId = User.userInfo?.id
  }
  dayDetailMapKey.value.push(query.date)
  const prevRes = await workTimeRecordTotal(query)
  prevRes.info.dayDetailList.forEach((item: any) => {
    dayDetailMap.value[item.workDate] = item
  })

  console.log(1)

  // 获取下一个月的工时统计
  if (currentMonth.value == 12) {
    if (currentYear.value + 1 > systemYear) return
    query.date = `${currentYear.value + 1}-01-01`
  } else {
    const month =
      currentMonth.value > 8
        ? currentMonth.value + 1
        : `0${currentMonth.value + 1}`
    query.date = `${currentYear.value}-${month}-01`
    query.userId = User.userInfo?.id
  }
  dayDetailMapKey.value.push(query.date)
  const nextRes = await workTimeRecordTotal(query)
  nextRes.info.dayDetailList.forEach((item: any) => {
    dayDetailMap.value[item.workDate] = item
  })
}

const clickDay = (data: any) => {
  const [year, month] = data.day.split('-')
  userTargetTime.value = data.day
  currentYear.value = year
  currentMonth.value = Number(month)
  if (String(month)[0] == '0') {
    currentMonth.value = Number(String(month)[1])
  }
}

const getDayCode = (day: string): number => {
  if (!dayDetailMap.value[day]) {
    return -1
  }
  return dayDetailMap.value[day].dayCode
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

const isWeekend = (day: string): boolean => {
  const givenDate = new Date(day).getDay()
  if (givenDate == 6 || givenDate == 0) {
    return true
  }
  return false
}

watch([() => currentMonth.value, () => currentYear.value], () => {
  getWorkTimeRecordTotal()
})

// 设置rem函数
const setRem = () => {
  const designWidth = 750 / 2
  // 获取屏幕宽度
  const screenWidth =
    document.documentElement.clientWidth || document.body.clientWidth
  // 设置html的根字体大小
  document.documentElement.style.fontSize = screenWidth / designWidth + 'px'
}
onMounted(() => {
  setRem()
  var targetElement = document.head
  // 禁止用户缩放
  targetElement.innerHTML +=
    '<meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0;" name="viewport" />'
  // 监听屏幕尺寸变化
  window.addEventListener('resize', setRem)
})
</script>

<style scoped lang="scss">
.mobile-working {
  height: 100%; /* 假设设计稿上的高度为50px */
  padding: 10rem 12rem;
  font-size: 14rem;

  .header {
    display: flex;
    align-items: center;
    margin-bottom: 10rem;

    .working-hours {
      display: flex;
      align-items: center;
      height: 24rem;
      color: #18181b;

      .month,
      .day {
        min-width: 100rem;
        padding: 4rem 8rem;
        margin-right: 12rem;
        font-size: 12rem;
        line-height: 16rem; /* 133.333% */
        background-color: #f4f4f5;
        border-radius: 4px;
      }
    }

    .user {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: flex-end;

      span {
        font-size: 12rem;
        line-height: normal;
      }

      img {
        width: 18rem;
        height: 18rem;
        margin-right: 2rem;
      }
    }
  }

  .select-date {
    display: flex;
    align-items: center;
    margin-bottom: 10rem;

    .select-box {
      display: flex;
      flex: 1;
      align-items: center;

      :deep(.select) {
        .left,
        .right {
          i {
            width: 10rem;
            height: 10rem;
            font-size: 10rem;
          }
        }
      }
    }

    :deep(.el-select) {
      width: 74rem;
      height: 28rem;
      padding: 4rem 8rem;
      border-radius: 4rem;

      .el-select__wrapper {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        height: 100% !important;
        min-height: 0 !important;
        padding: 0;
        margin-top: 0 !important;
        line-height: 16rem !important;
      }

      .el-select__input {
        height: 0 !important;
      }

      .el-select__selected-item {
        span {
          margin-left: 0 !important;
          font-size: 10rem;
        }
      }
    }

    :deep(.select) {
      width: 132rem;
      height: 28rem;
      margin-right: 12rem;
      margin-left: 0;

      .icon {
        right: 35rem;
        width: 12rem;
        height: 12rem;
      }

      .left,
      .right {
        width: 28rem;
        height: 28rem;
        margin-right: 1rem;
        border-radius: 6rem 0 0 6rem;
      }

      .right {
        margin: 0;
        margin-left: 1rem;
        border-radius: 0 6rem 6rem 0;
      }
    }

    :deep(.month-select) {
      width: 114rem;
    }
  }

  .back-day {
    width: 52rem;
    height: 21rem;
    font-size: 10rem;
    color: #0c419a;
    border: 1px solid #0c419a;

    --el-button-active-bg-color: #eff6ff !important;

    :deep(span) {
      font-size: 10rem;
    }
  }

  :deep(.el-calendar) {
    .el-calendar__header {
      display: none;
      border-bottom: 0;
    }

    .el-calendar-day {
      padding: 0 !important;

      .day {
        font-size: 14px;
        color: #969696;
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
            background-color: #fafafa;
          }

          &:hover {
            &::before {
              background-color: #eff6ff !important;
            }
          }
        }

        .day {
          color: #e0e0e0;
        }
      }

      .is-selected {
        background: none !important;

        .calendar-content {
          background: none !important;
        }
      }

      .is-today {
        background: #eff6ff !important;
      }
    }

    .calendar-content {
      height: 100%;
      padding: 3rem;
      padding-bottom: 0 !important;
      border: 1px solid transparent !important;

      .content {
        position: relative;
        display: flex;
        flex-direction: column;
      }

      &:hover {
        background-color: #eff6ff !important;
      }

      .calendar-day {
        position: relative;
        height: 19rem;

        .tag {
          position: absolute;
          top: 3rem;
          right: 0;
          width: 12rem;
          height: 12rem;
          font-size: 9rem;
          font-style: normal;
          font-weight: 400;
          line-height: 12rem;
          color: #fff;
          text-align: center;
          background: #0c419a;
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

      .events {
        height: 14rem;
      }

      .calendar-day-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 3rem;
        padding-right: 0;
        font-size: 9rem;
        font-style: normal;
        font-weight: 400;
        line-height: normal;
        color: #0c419a;

        span {
          font-size: 9rem;
          font-weight: 400;
        }

        .input-type {
          width: 4rem;
          height: 4rem;
          background-color: #585757;
          border-radius: 50%;
        }

        .NORMAL {
          background-color: #047857;
        }

        .CANDIDATE {
          background-color: #0c419a;
        }

        .MISSING {
          background-color: #b33f2e;
        }
      }
    }

    .is-selected-day {
      background-color: #eff6ff !important;
      border: 1px solid #0c419a !important;

      &::before {
        background-color: #eff6ff !important;
      }
    }

    .weekend {
      background-color: #fafafa;
    }

    .el-calendar-table {
      th {
        padding: 3rem !important;
        font-size: 10rem;
        color: #898989;
        text-align: left;
        border: 1px solid #e8e8e8;

        &:nth-child(1),
        &:nth-child(7) {
          background-color: #fafafa;
        }
      }
    }

    .el-calendar__body {
      padding: 0;

      .el-calendar-day {
        height: 51rem;

        .day {
          font-size: 12rem;
        }
      }
    }
  }

  .set-working-hours {
    border: 1px;

    :deep(.SetWorkingHours) {
      padding: 0;
      box-shadow: none;

      .config {
        display: none;
      }

      .time {
        display: flex;
        align-items: center;
        font-size: 12rem;
      }

      .garden {
        width: 4rem;
        height: 4rem;
      }

      .checkout-set {
        span {
          font-size: 10rem;
        }

        .el-icon {
          font-size: 10rem;
        }
      }
    }
  }
}

:deep(.dialog),
:deep(.del-dialog) {
  width: 94% !important;
  padding: 16rem;

  .el-dialog__title {
    font-size: 13rem;
  }

  .el-dialog__header {
    padding-bottom: 16rem;
  }

  .el-dialog__headerbtn {
    width: 48rem;
    height: 48rem;
  }

  .el-form {
    width: 100%;
    max-width: 100% !important;

    .el-form-item {
      align-items: center;
    }
  }

  .el-form-item__label {
    width: 100rem !important;
    font-size: 12rem;
  }

  .el-form-item__content {
    font-size: 12rem;
    line-height: 32rem;
  }

  .el-form-item--default {
    margin-bottom: 18rem;
  }

  .el-input__wrapper {
    height: 32rem;
  }

  .el-button {
    width: 57rem;
    height: 32rem;

    span {
      font-size: 14rem;
    }
  }

  input {
    height: 100%;
    font-size: 12rem;
  }
}

:deep(.SetWorkingHours) {
  min-height: 200rem;
  padding: 16rem;
  padding-bottom: 100rem;

  .config {
    .left {
      .garden {
        width: 8rem;
        height: 8rem;
        margin-right: 8rem;
      }
    }

    .right {
      flex: 1;
      padding-right: 16rem;
      text-align: right;

      .config-button {
        height: 24rem;
        font-size: 10rem;
        line-height: 24rem;
        border-radius: 100rem;
      }
    }
  }

  .day {
    padding-right: 0;
    margin-top: 16rem;
    margin-bottom: 10rem;
    font-size: 13rem;
    line-height: 20rem; /* 153.846% */

    .garden {
      display: inline-block;
      width: 8rem;
      height: 8rem;
      margin-right: 8rem;
    }

    .checkout-set {
      padding: 0 10rem;
      font-size: 12rem;
      border-radius: 100rem;

      i {
        width: 12rem;
        height: 12rem;
        font-size: 12rem;
      }
    }

    .dd-time {
      display: flex;
      font-size: 12rem;

      img {
        height: 20rem;
        margin-right: 5rem;
      }

      .number {
        margin: 0 2rem;
        font-size: 12rem;
      }
    }
  }

  .working-hours {
    height: calc(100% - 65rem);
    padding-right: 0;

    &::-webkit-scrollbar {
      width: 6rem !important;
      height: 6rem !important;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 6rem;
    }

    &::-webkit-scrollbar-track {
      border-radius: 6rem;
    }

    .item {
      margin-bottom: 20rem;

      .title {
        height: 20rem;
        padding: 0 10rem;
        margin-bottom: 8rem;
        font-size: 12rem;
        line-height: 18rem;
        border-radius: 6rem;

        img {
          width: 12rem;
        }
      }

      .model {
        .title {
          span {
            font-size: 12rem;
          }
        }
      }

      .group-name {
        height: 20rem;
        line-height: 20rem;
      }

      .add-model-text {
        display: flex;
        align-items: center;
        height: 20rem;
        line-height: 20rem !important;

        .text {
          height: 20rem !important;
          line-height: 19rem !important;
        }
      }

      .item-list,
      .children-node {
        min-height: 24rem;
        padding-left: 8rem;
        margin-bottom: 8rem;
        font-size: 12rem;
        line-height: 20rem;

        .header {
          img {
            width: 24rem;
          }
        }

        .label {
          display: -webkit-box; // 特别显示模式
          max-width: 210rem;
          font-size: 12rem;
          font-weight: 350;
          line-height: 14rem;
          -webkit-box-orient: vertical; // 盒子中内容竖直排列

          span {
            font-size: 12rem;
            vertical-align: middle;
          }
        }

        .labelDelete {
          text-decoration: line-through; /* 添加删除线 */
        }

        .ipt {
          margin-left: 20rem;

          :deep(.el-input__wrapper) {
            width: 140rem;
            height: 28rem;
          }

          .el-input {
            font-size: 12rem;

            .el-input__wrapper {
              height: 28rem;
            }

            input {
              height: 100%;
              font-size: 12rem;
            }
          }

          .text {
            right: 8rem;
            font-size: 12rem;
          }
        }

        .hours {
          font-size: 12rem;
          letter-spacing: 0.1em;
        }
      }

      .model-item-list {
        .header {
          margin-bottom: 7rem;
        }

        .children-title {
          margin-left: 10rem;
          font-size: 12rem;

          span {
            font-size: 12rem;
          }
        }
      }

      .clear {
        .el-icon svg {
          width: 8rem;
          height: 8rem;
        }
      }
    }

    .other {
      .item-list {
        .label {
          padding-left: 8rem;
        }
      }
    }
  }
}

:deep(.del-dialog) {
  .el-dialog__body {
    padding: 20rem 0;
    font-size: 14rem;
  }

  .el-dialog__close {
    font-size: 14rem;
  }

  span {
    font-size: 14rem;
  }
}
</style>

<style lang="scss">
.cascader-popper {
  li {
    height: 34rem;
    font-size: 10rem;

    span {
      display: block;
      height: 100%;
      line-height: 34rem;
    }

    .el-icon svg {
      width: 4rem;
      height: 4rem;
    }
  }

  .el-cascader-menu {
    min-width: 120rem;
  }

  .el-scrollbar__wrap {
    height: 204rem;
  }

  .el-scrollbar {
    .el-cascader-node__label {
      padding-left: 10rem;
    }

    &:nth-child(2) {
      .el-cascader-node__label {
        padding-left: 15rem;
      }
    }
  }
}
</style>

<style lang="scss">
.el-popper {
  .el-cascader-node__label {
    font-size: 12rem;
  }
}
</style>
