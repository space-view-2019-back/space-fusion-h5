<template>
  <div class="SetWorkingHours">
    <div class="config">
      <div class="left">
        <el-tooltip
          class="box-item"
          effect="dark"
          content="正常"
          placement="top"
        >
          <span class="garden"></span>
        </el-tooltip>
        <el-tooltip
          class="box-item"
          effect="dark"
          content="异常"
          placement="top"
        >
          <span class="garden"></span>
        </el-tooltip>
        <el-tooltip
          class="box-item"
          effect="dark"
          content="补填"
          placement="top"
        >
          <span class="garden"></span>
        </el-tooltip>
        <el-tooltip
          class="box-item"
          effect="dark"
          content="待填"
          placement="top"
        >
          <span class="garden"></span>
        </el-tooltip>
      </div>
      <div class="right flex items-center justify-end">
        <el-button
          type="primary"
          class="config-button mr-[10px]"
          :icon="Select"
          color="#e6f7f4"
          @click="showSetClassification"
        >
          分类配置
        </el-button>

        <div
          class="flex cursor-pointer items-center rounded-[4px] border border-(--el-color-primary) bg-(--primary-color) px-[10px] py-[2px] text-white select-none hover:bg-(--el-color-primary)"
          @click="showExport"
        >
          <svg-icon
            icon-class="preview"
            size="14px"
            color="var(--el-color-primary)"
          />
          工时报表
        </div>
      </div>
    </div>
    <div class="day">
      <div class="time">
        <span :class="[getInputType, { garden: getInputType }]"></span>
        {{ systemTime == props.userTargetTime ? '今天' : '' }}
        {{ props.userTargetTime }}
      </div>
      <div class="dd-time">
        <img src="@/assets/icons/dd-logo.svg" alt="" />
        钉钉工时:
        <span class="number">{{ ddWorkTime }}</span>
        时
      </div>
      <div class="checkout-set" v-if="!showInput" @click="showInputFun">
        填报
      </div>
      <div class="checkout-set" v-else @click="changeShowInput">
        <el-icon><Edit color="#60480e" /></el-icon>
        <span class="ml-1">工时共{{ dayHours }}小时</span>
      </div>
    </div>
    <div class="working-hours" v-loading="loading">
      <div class="item" v-for="(item, index) in detailList" :key="index">
        <!-- 型号 -->
        <div class="model" v-if="isModel(item)">
          <div class="title">
            <div class="add-model-text" v-if="showInput">
              <span class="text mr-[3px]">{{ item.groupName }}</span>

              <img
                src="@/assets/icons/plus2.svg"
                alt=""
                class="cursor-pointer"
                @click="showAddDialog"
              />
            </div>
            <span class="group-name" v-else>{{ item.groupName }}</span>
          </div>

          <div
            class="item-list model-item-list"
            v-for="children in item.detailList"
            :key="children.reqId"
          >
            <div class="header">
              <svg-icon
                icon-class="satellite-solid"
                v-if="isModel(item)"
                size="20px"
              />

              <div class="children-title">
                {{ children.mainName }}
                <span v-if="children.subName">/ {{ children.subName }}</span>
              </div>
            </div>

            <div
              class="children-node"
              v-for="childrenNode in children.detailList"
              :key="childrenNode.signKey"
              :class="{ 'allow-clear': childrenNode.recordType == 2 }"
            >
              <div class="label">
                <span class="mr-2">
                  <span>{{ childrenNode.mainName }}</span>
                  <span v-if="childrenNode.subName">
                    >>
                    <el-button
                      link
                      type="primary"
                      @click="goto(childrenNode)"
                      v-if="childrenNode.processId"
                    >
                      {{ childrenNode.subName }}
                    </el-button>

                    <span v-else>{{ childrenNode.subName }}</span>
                  </span>
                </span>
                <span
                  class="clear"
                  v-if="childrenNode.recordType == 2 && showInput"
                  @click="showDelDialog(childrenNode)"
                >
                  <el-icon><Close color="#212121" /></el-icon>
                </span>
              </div>
              <div class="ipt">
                <div v-if="showInput">
                  <el-input
                    v-if="showInput"
                    v-model="childrenNode.workTime"
                    class="m-2 w-50"
                    placeholder=" "
                    @blur="setWorkTimeUpdateRecord(childrenNode)"
                    @keyup.enter="inputBlur"
                  />
                  <div class="text">时</div>
                </div>

                <span v-else class="hours">
                  {{
                    childrenNode.workTime > 9999
                      ? '9999+'
                      : childrenNode.workTime
                  }}
                  时
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="other" v-else>
          <div class="title">
            {{ item.groupName }}
          </div>
          <div
            class="item-list"
            v-for="children in item.detailList"
            :key="children.reqId"
          >
            <div class="label" :class="{ labelDelete: children.delete }">
              {{ children.mainName }}
              <span v-if="children.subName">>> {{ children.subName }}</span>
            </div>
            <div class="ipt">
              <div v-if="showInput">
                <el-input
                  v-model="children.workTime"
                  class="m-2 w-50"
                  placeholder=" "
                  :disabled="children.delete"
                  @blur="setWorkTimeUpdateRecord(children)"
                  @keyup.enter="inputBlur"
                />
                <div class="text">时</div>
              </div>

              <span v-else class="hours">
                {{ children.workTime || '--' }} 时
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建型号其他 -->
    <el-dialog
      v-model="addVisible"
      title="创建型号其他"
      width="480"
      class="dialog"
    >
      <el-form
        label-position="left"
        :model="form"
        :rules="rules"
        label-width="100"
        ref="addProcessRef"
        style="max-width: 600px"
      >
        <el-form-item label="型号: " prop="styleId">
          <el-cascader
            :show-all-levels="false"
            v-model="form.styleId"
            :options="options"
            style="width: 100%"
            @change="getProcessSelectList"
            popper-class="cascader-popper"
          />
        </el-form-item>

        <el-form-item label="流程名称: " prop="typeId">
          <el-cascader
            :show-all-levels="false"
            v-model="form.typeId"
            :options="processList"
            style="width: 100%"
            popper-class="cascader-popper"
          />
        </el-form-item>

        <el-form-item label="描述: " prop="description">
          <el-input v-model="form.description" placeholder="请输入描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addVisible = false">取消</el-button>
          <el-button
            color="#0c419a"
            :loading="addLoading"
            @click="addWorkTimeAddStyleRecord"
          >
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 删除节点 -->
    <el-dialog v-model="delVisible" width="480" class="del-dialog">
      是否删除 {{ delNode.mainName }}
      <span v-if="delNode.subName">>> {{ delNode.subName }}</span>
      流程节点
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="delVisible = false" text class="clone">
            取消
          </el-button>
          <el-button color="#f04d1d" :loading="delLoading" @click="delProcess">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Close, Edit, Select } from '@element-plus/icons-vue'

import {
  computed,
  defineProps,
  onMounted,
  reactive,
  ref,
  watch,
  withDefaults,
} from 'vue'

import { useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

import {
  getDingWorkTime,
  processSelectList,
  removeRecord,
  workTimeAddStyleRecord,
  workTimeRecordDetail,
  workTimeUpdateRecord,
  workTypeModelList,
} from '@/api/workingHoursFilling/index'
import {
  ProcessSelectList,
  WorkTimeRecordDetail,
  WorkTypeModelList,
} from '@/api/workingHoursFilling/types'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import { useWorkingHours } from '@/store/modules/workingHours'
import DateUtils from '@/utils/dateUtil'

import { WorkInputType } from '../enum/index'

type PropsType = {
  userTargetTime: string
  userId: string[]
  dayDetailMap: any
  systemTime: string
}
const props = withDefaults(defineProps<PropsType>(), {
  userTargetTime: DateUtils.formatByDefault(new Date()).split(' ')[0],
  userId: () => [],
  systemTime: '',
  dayDetailMap: () => ({}),
})

const workingHoursStore = useWorkingHours()
const User = useUserStore()
const Emits = defineEmits(['change'])
const appStore = useAppStore()
const router = useRouter()

/**
 * 是否展示选择框
 */
const showInput = ref(false)

/**
 * 添加型号
 */
const addVisible = ref(false)
const form = reactive({
  description: '',
  styleId: [],
  typeId: '',
  workDate: '',
})
const rules = reactive({
  description: [{ required: true, message: ' ', trigger: 'blur' }],
  typeId: [{ required: true, message: ' ', trigger: 'change' }],
  styleId: [{ required: true, message: ' ', trigger: 'change' }],
})

const options = ref<WorkTypeModelList[]>([])
const getModelList = async () => {
  const res = await workTypeModelList()
  options.value = res.info
}

const changeShowInput = () => {
  showInput.value = !showInput.value
  Emits('change')
}

const showInputFun = () => {
  if (props.userId && props.userId.includes(User.id)) {
    showInput.value = true
    return
  }
  if (props.userId && props.userId.length) {
    showInput.value = false
    return
  }
  showInput.value = true
}

const showExport = () => {
  workingHoursStore.setIsShowWorkingHours(false)
  workingHoursStore.setClassifySetting(false)
  workingHoursStore.setIsShowExport(true)
}

/**
 * 获取流程节点选项
 */
const processList = ref<ProcessSelectList[]>([])
const getProcessSelectList = async () => {
  form.typeId = ''
  const res = await processSelectList(form.styleId[form.styleId.length - 1])
  processList.value = res.info
}

/**
 * 新增型号填报记录
 */
const addLoading = ref(false)
const addProcessRef = ref<FormInstance>()
const addWorkTimeAddStyleRecord = () => {
  if (!addProcessRef.value) return
  addProcessRef.value.validate(async (valid) => {
    if (valid) {
      addLoading.value = true
      try {
        await workTimeAddStyleRecord({
          ...form,
          styleId: form.styleId[form.styleId.length - 1],
          typeId: form.typeId[form.typeId.length - 1],
          workDate: props.userTargetTime,
        })
        addProcessRef.value?.resetFields()
        addVisible.value = false
        getWorkTimeRecordDetail('init')
        Emits('change')
      } catch (error) {
        addLoading.value = false
      }
      addLoading.value = false
    } else {
      console.log('error submit!')
      return false
    }
  })
}

const showAddDialog = () => {
  addVisible.value = true
  getModelList()
}

const showSetClassification = () => {
  workingHoursStore.setClassifySetting(true)
  workingHoursStore.setIsShowWorkingHours(false)
  workingHoursStore.setIsShowExport(false)
}

/**
 * 判断是否是型号项目
 */
const isModel = (row: WorkTimeRecordDetail): boolean => {
  if (row.model) {
    return true
  }
  return false
}

/**
 * 获取填报详情（日）
 */
const detailList = ref<WorkTimeRecordDetail[]>([])
const dayHours = ref(0)
const getHours = (data: WorkTimeRecordDetail[]) => {
  data.forEach((item) => {
    if (item.detailList && item.detailList.length) {
      getHours(item.detailList as WorkTimeRecordDetail[])
    } else {
      dayHours.value = dayHours.value + Number(item.workTime || 0)
    }
  })
}

const loading = ref(false)
const getWorkTimeRecordDetail = async (type: 'update' | 'init') => {
  if (type === 'init') {
    loading.value = true
  }
  const query = {
    date: props.userTargetTime,
  }
  if (props.userId) {
    query['userId'] = props.userId[props.userId.length - 1]
  }
  const res = await workTimeRecordDetail(query)
  dayHours.value = 0
  getHours(res.info || [])
  detailList.value = res.info || []
  if (type === 'init') {
    loading.value = false
  }
}

/**
 * 获取dd工时
 */
const ddWorkTime = ref(0)
const getDDWorkingHours = async () => {
  const query = {
    date: props.userTargetTime,
    userId: User.id,
  }
  if (props.userId && props.userId.length) {
    query['userId'] = props.userId[props.userId.length - 1]
  }
  const res = await getDingWorkTime(query)
  if (res.info == -100) {
    // @ts-ignore
    ddWorkTime.value = res.msg
  } else {
    ddWorkTime.value = res.info || 0
  }
}

watch([() => props.userTargetTime, () => props.userId], () => {
  getWorkTimeRecordDetail('init')
  getDDWorkingHours()
  if (props.userId && !props.userId.includes(User.id)) {
    showInput.value = false
  }
})
onMounted(() => {
  getWorkTimeRecordDetail('init')
  getDDWorkingHours()
})

/**
 * 更新数据
 */
const setWorkTimeUpdateRecord = async (data: any) => {
  if (!data.workTime || !data.workTime.trim()) {
    data.workTime = 0
  }
  const reg = /^\d+(\.\d+)?$/
  if (!reg.test(data.workTime)) {
    ElMessage.warning('输入有误')
    return
  }
  const query = {
    ...data,
    workDate: props.userTargetTime,
    typeId: data.reqId,
  }
  await workTimeUpdateRecord(query)
  getWorkTimeRecordDetail('update')
  Emits('change')
}

const inputBlur = (e: any) => {
  if (!e) return
  e.target?.blur()
}

const getInputType = computed((): number | boolean => {
  if (!props.userTargetTime || !props.dayDetailMap) {
    return false
  }

  if (props.dayDetailMap[props.userTargetTime]) {
    return WorkInputType[props.dayDetailMap[props.userTargetTime].inputType]
  }
  return false
})

/**
 * 删除流程节点
 */
const delVisible = ref(false)
const delLoading = ref(false)
const delNode = ref<{ deleteId: string } | any>({})
const showDelDialog = (row: { deleteId: string } | any) => {
  delNode.value = row
  console.log(row)
  delVisible.value = true
}
const delProcess = async () => {
  delLoading.value = true
  try {
    const res = await removeRecord(delNode.value.deleteId)
    if (res.status) {
      delLoading.value = false
      ElMessage.success('删除成功')
      getWorkTimeRecordDetail('init')
      Emits('change')
      delVisible.value = false
    }
  } catch (error) {
    delLoading.value = false
  }
}

const goto = (row: any) => {
  appStore.setGotoFlowInfo(row)
  router.push('/system/flow')
}
</script>

<style scoped lang="scss">
.SetWorkingHours {
  height: 100%;
  padding: 16px;
  padding-right: 0;
  box-shadow: -2px 0px 11px 0px rgba(0, 0, 0, 0.2);

  .config {
    display: flex;

    .left {
      flex: 1;

      .garden {
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 8px;
        background-color: #047857;
        border-radius: 50%;

        &:nth-child(2) {
          background-color: #b33f2e;
        }

        &:nth-child(3) {
          background-color: #0c419a;
        }

        &:nth-child(4) {
          background-color: #585757;
        }
      }
    }

    .right {
      flex: 1;
      padding-right: 16px;
      text-align: right;

      .config-button {
        height: 24px;
        font-size: 10px;
        line-height: 24px;
        color: #004439 !important;
        background: #e6f7f4 !important;
        border-color: #004439 !important;
        border-radius: 100px;
      }
    }
  }

  .day {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding-right: 16px;
    margin-top: 16px;
    margin-bottom: 10px;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 20px; /* 153.846% */
    color: #0c419a;

    .time {
      .garden {
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 8px;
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

    .checkout-set {
      display: flex;
      align-items: center;
      padding: 0 10px;
      font-size: 12px;
      color: #60480e;
      cursor: pointer;
      user-select: none;
      background-color: #fef7e9;
      border: 1px solid #f6d17b;
      border-radius: 100px;

      i {
        width: 12px;
        height: 12px;
      }
    }

    .dd-time {
      display: flex;

      img {
        height: 20px;
        margin-right: 5px;
      }

      .number {
        margin: 0 2px;
      }
    }
  }

  .working-hours {
    height: calc(100% - 65px);
    padding-right: 16px;
    overflow-y: auto;
    scrollbar-width: auto !important;

    &::-webkit-scrollbar {
      display: block;
      width: 6px !important;
      height: 6px !important;
      background-color: #fff !important;
    }

    &::-webkit-scrollbar-thumb {
      background: rgb(231 231 231) !important;
      border-radius: 6px;
    }

    &::-webkit-scrollbar-track {
      border-radius: 6px;
    }

    .add-model-text {
      display: flex;
      align-items: center;
    }

    .item {
      margin-bottom: 20px;

      .title {
        display: inline-block;
        height: 20px;
        padding: 0 10px;
        margin-bottom: 8px;
        font-size: 12px;
        line-height: 20px;
        color: #fff;
        vertical-align: middle;
        background: #8b5cf6;
        border-radius: 6px;

        .text {
          display: inline-block;
          height: 20px;
          line-height: 20px;
          vertical-align: middle;
        }

        img {
          display: inline-block;
          margin-left: 5px;
          vertical-align: middle;
          cursor: pointer;
        }
      }

      .item-list,
      .children-node {
        display: flex;
        align-items: center;
        min-height: 28px;
        padding-left: 8px;
        margin-bottom: 8px;
        font-size: 12px;
        font-style: normal;
        line-height: 20px;
        color: #000;

        .label {
          display: -webkit-box; // 特别显示模式
          width: 65%;
          max-width: 210px;

          // overflow: hidden; // 溢出内容隐藏
          font-weight: 350;
          line-height: 14px;

          // text-overflow: -o-ellipsis-lastline;
          // text-overflow: ellipsis; // 文本溢出部分用省略号表示
          // -webkit-line-clamp: 2; // 行数
          // line-clamp: 2;
          -webkit-box-orient: vertical; // 盒子中内容竖直排列
        }

        .labelDelete {
          text-decoration: line-through; /* 添加删除线 */
        }

        .ipt {
          position: relative;
          flex: 1;
          margin-left: 20px;

          :deep(.el-input__wrapper) {
            width: 140px;
            height: 28px;
          }

          .el-input {
            margin: 0;
            font-size: 12px;
          }

          .text {
            position: absolute;
            top: 50%;
            right: 8px;
            font-size: 12px;
            transform: translateY(-50%);
          }
        }

        .hours {
          display: block;
          font-size: 12px;
          font-style: normal;
          font-weight: 700;
          line-height: normal;
          color: #0c419a;
          text-align: right;
          letter-spacing: 0.1em;
        }
      }

      .allow-clear {
        .label {
          color: #b33f2e;
          vertical-align: middle;
        }

        .clear {
          font-weight: bold;
          vertical-align: middle;
          cursor: pointer;
        }
      }

      .model-item-list {
        display: block;

        .header {
          display: flex;
          align-items: center;
          margin-bottom: 7px;
        }

        .children-title {
          margin-left: 10px;
          font-size: 12px;
          font-style: normal;
          font-weight: 700;
          color: #212121;
        }
      }
    }

    .other {
      .item-list {
        .label {
          padding-left: 8px;
        }
      }
    }
  }
}

:deep(.dialog) {
  .el-dialog__title {
    font-size: 14px;
    font-weight: 700;
  }
}

:deep(.del-dialog) {
  --el-dialog-margin-top: 30vh;

  .el-dialog__body {
    font-size: 15px;
    font-style: normal;
    font-weight: 600;
    line-height: normal;
    letter-spacing: 0.09px;
  }

  .dialog-footer {
    .clone {
      color: #0c419a;
    }
  }
}
</style>
