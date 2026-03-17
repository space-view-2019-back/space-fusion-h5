<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="750"
    :title="getMode"
    :close-on-click-modal="false"
  >
    <div class="h-[calc(70vh-120px)] overflow-y-auto p-8">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="138"
        label-position="left"
      >
        <FormItem label="型号：" prop="style">
          <Cascader
            v-model="form.style"
            prop-name="style"
            :options="modelOptions"
            placeholder="请选择型号"
            :show-all-levels="false"
          />
        </FormItem>
        <FormItem label="专业组：" prop="techGroup">
          <SelectV2
            v-model="form.techGroup"
            :options="proGroupOptions"
            placeholder="请选择专业组"
          />
        </FormItem>
        <FormItem label="分系统工作名称：" prop="systemGroup">
          <SelectV2
            v-model="form.systemGroup"
            :options="systemGroupOptions"
            filterable
            placeholder="请选择分系统工作名称"
          />
        </FormItem>
        <FormItem label="流程名称：" prop="name">
          <Input v-model="form.name" clearable />
        </FormItem>
        <FormItem label="是否包含假期" prop="">
          <el-checkbox-group
            v-model="form.holidayCfg"
            class="el-checkbox-group-vacation"
            :disabled="
              Boolean(form.nodeId || mode === 'modify' || mode === 'copy')
            "
          >
            <el-checkbox :value="HolidayEnum.Holiday" border>
              节假日
            </el-checkbox>
            <el-checkbox :value="HolidayEnum.Weekend" border>周末</el-checkbox>
          </el-checkbox-group>
        </FormItem>
        <FormItem label="开始时间：" prop="startTime">
          <DatePicker
            :disabled="Boolean(form.nodeId)"
            v-model="form.startTime"
            type="datetime"
            placeholder="请选择开始时间"
            format="YYYY/MM/DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:00"
            popper-class="startTime-popper"
          />
        </FormItem>
        <FormItem
          label="结束时间："
          prop="endTime"
          v-if="mode !== 'createChildFlow'"
        >
          <DatePicker
            :disabled="Boolean(form.nodeId)"
            v-model="form.endTime"
            type="datetime"
            placeholder="请选择结束时间"
            format="YYYY/MM/DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:00"
            popper-class="startTime-popper"
            :min-date="form.startTime"
          />
        </FormItem>
        <FormItem label="★ 说明：" prop="starDesc">
          <Input v-model="form.starDesc" clearable />
        </FormItem>
        <FormItem label="■ 说明：" prop="squareDesc">
          <Input v-model="form.squareDesc" clearable />
        </FormItem>
        <FormItem label="▲ 说明：" prop="triangleDesc">
          <Input v-model="form.triangleDesc" clearable />
        </FormItem>
        <FormItem label="默认审核人：" prop="defApplyUserId">
          <Cascader
            class="w-full"
            :options="userStore.userList"
            v-model="form.defApplyUserId"
            :show-all-levels="false"
            filterable
            clearable
          />
        </FormItem>
        <FormItem label="抄送人：" prop="copySendUserIdList">
          <Cascader
            class="w-full"
            :options="userStore.userList"
            v-model="form.copySendUserIdList"
            :show-all-levels="false"
            :props="copySendProps"
            filterable
            collapse-tags
            collapse-tags-tooltip
            :max-collapse-tags="3"
            clearable
          />
        </FormItem>
      </Form>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <Popconfirm
          v-if="!form.nodeId && Boolean(form.id) && mode !== 'copy'"
          title="确认删除？"
          @confirm="handleDelete"
        >
          <template #reference>
            <Button type="danger" plain :loading="delLoading">删除</Button>
          </template>
        </Popconfirm>

        <div class="item-center flex flex-1 justify-end">
          <Button @click="dialogFormVisible = false" type="primary" link>
            取消
          </Button>
          <Button
            type="primary"
            :loading="loading"
            @click="handleConfirm(ruleFormRef)"
          >
            确定
          </Button>
        </div>
      </span>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from 'vue'

import {
  CascaderOption,
  ElMessage,
  FormInstance,
  FormRules,
} from 'element-plus'

import {
  Button,
  Cascader,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  Input,
  Popconfirm,
  SelectV2,
} from '@monorepo/ui'

import { joinProcessApi } from '@/api/node'
import {
  copyProcess,
  getProcessTimeApi,
  removeProcessApi,
  saveOrUpdate,
} from '@/api/process'
import {
  HolidayEnum,
  SaveOrUpdateResult,
  saveOrUpdate as saveOrUpdateType,
} from '@/api/process/types'
import { useUserStore, useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { Card, JoinDetail } from '../hooks'
import { useNodeUtil } from '../hooks/useNode'
import { NodeJoinDetailEnum } from '../types'

const workFlowStore = useWorkFlowStore()
const userStore = useUserStore()

const mode = ref<'create' | 'createChildFlow' | 'modify' | 'copy'>('create')

const getMode = computed(() => {
  if (mode.value === 'create') {
    return '流程创建'
  } else if (mode.value === 'createChildFlow') {
    return '创建子流程'
  } else if (mode.value === 'modify') {
    return '编辑流程'
  } else {
    return '复制流程'
  }
})

const copySendProps = {
  multiple: true,
}

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()
const rules = reactive<FormRules>({
  style: [
    {
      required: true,
      message: '请选择型号',
      trigger: 'change',
    },
  ],
  techGroup: [
    {
      required: true,
      message: '请选择专业组',
      trigger: ['change'],
    },
  ],
  systemGroup: [
    {
      required: true,
      message: '请选择分系统',
      trigger: 'change',
    },
  ],
  name: [
    {
      required: true,
      validator: (_: any, value: any, callback: any) => {
        if (value.trim() === '') {
          callback(new Error('请输入流程名称'))
        } else if (value.trim().length < 1 || value.trim().length > 20) {
          callback(new Error('1-20字之内'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change'],
    },
  ],
  startTime: [
    {
      type: 'date',
      required: true,
      message: '请选择开始时间',
      trigger: 'change',
    },
  ],
  endTime: [
    {
      type: 'date',
      required: true,
      message: '请选择结束时间',
      trigger: 'change',
    },
    {
      validator: (_: any, value: any, callback: any) => {
        if (form.value.startTime && value && value < form.value.startTime) {
          callback(new Error('结束时间不能早于开始时间'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
  starDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' },
  ],
  squareDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' },
  ],
  triangleDesc: [
    { required: true, message: '请输入说明', trigger: 'blur' },
    { min: 1, max: 999, message: '1-999字之内', trigger: 'blur' },
  ],
  defApplyUserId: [
    {
      required: true,
      message: '请选择默认审核人',
      trigger: 'change',
    },
  ],
  copySendUserIdList: [
    {
      required: false,
      message: '请选择抄送人',
      trigger: 'change',
    },
  ],
})

/**
 * 型号可选
 */
const modelOptions = computed(() => workFlowStore.styleList)
const baseForm = {
  // nodeId:'',  // 创建子流程时，父节点的id
  // id:'', // 流程id
  style: [], // styleId 的暂存
  techGroup: '', //专业组
  systemGroup: '',
  name: '',
  holidayCfg: [],
  startTime: formatDefaultTime(), // 默认当天的08:30
  endTime: '',
  starDesc:
    '表示由本专业组设计师负责的工作项目，项目办产保助理参与并给予标准规范上的指导，对输出结果进行审查，形成产保审查记录。',
  squareDesc: '表示由项目办产保助理直接负责的产保工作项目。',
  triangleDesc:
    '表示跨专业组、跨部门的工作项目，原则上总体专业设计部内部的工作项目自行闭环，跨部门的工作项目由室 (中心) 专项调度，必要时由项目办计划助理协助。',
  defApplyUserId: [],
  copySendUserIdList: [],
}
const form = ref<any>(cloneDeep(baseForm))

/**
 * 获取当天08:30的时间格式化字符串
 */
function formatDefaultTime() {
  return dayjs().hour(8).minute(30).second(0).format('YYYY-MM-DD HH:mm:ss')
}

/**
 * 专业组
 */
const proGroupOptions = computed(() => workFlowStore.userGroupList)

/**
 * 分系统工作名称列表
 */
const systemGroupOptions = computed(() => workFlowStore.systemGroupList)

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
    workFlowStore.setProcessInfo(info)
  }
}

/**
 * 删除流程
 */
const delLoading = ref(false)
const handleDelete = async () => {
  const processId = form.value.id
  if (!processId) return
  delLoading.value = true
  try {
    const { status } = await removeProcessApi(processId as string)
    if (status) {
      dialogFormVisible.value = false
      form.value = cloneDeep(baseForm)
      ElMessage.success('删除成功')
      eventbus.$emit('queryTable', null)
    }
  } finally {
    delLoading.value = false
  }
}

/**
 * 创建或编辑流程
 */
const loading = ref(false)
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        if (mode.value === 'create' || mode.value === 'createChildFlow') {
          let promise: any
          let formData = formatFormData(form.value)
          if (form.value.nodeId) {
            // 创建子流程
            promise = await joinProcessApi(formData, form.value.nodeId)
          } else {
            promise = await saveOrUpdate(formData)
          }
          if (!promise.status) return
          if (form.value.nodeId) {
            // 如果是创建子流程
            workFlowStore.setCurrentFlow('flowChildData')
            workFlowStore.setInitState()
            await setProcessInfo(promise.info.id)
            // 赋值joinProcessName和joinProcessId
            const { getCardAndBranchByCardId } = useNodeUtil()
            const { card } = getCardAndBranchByCardId(
              workFlowStore.flowMainData.nodeList,
              form.value.nodeId!
            )
            if (!card!.nodeJoinDetail) {
              card!.nodeJoinDetail = {} as Record<
                NodeJoinDetailEnum,
                JoinDetail[]
              >
            }
            card!.nodeJoinDetail[NodeJoinDetailEnum.JOIN_PROCESS] = [
              {
                tarNodeId: promise.info.id,
                joinName: form.value.name,
              },
            ]
            eventbus.$emit('goWorkFlow', {
              ...cloneDeep(formData),
              joinUseNodeId: form.value.nodeId,
              id: promise.info.id,
            })
            const statusInfo = `${workFlowStore.defaultConfig?.name} / ${workFlowStore.defaultChildConfig?.name}`
            workFlowStore.setStatusInfo(statusInfo)
            eventbus.$emit('closeDrawer')
          } else {
            workFlowStore.setCurrentFlow('flowMainData')
            workFlowStore.setInitState()
            await setProcessInfo(promise.info.id)
            eventbus.$emit('goWorkFlow', { ...formData, id: promise.info.id })
            workFlowStore.setStatusInfo(workFlowStore.getFlowName)
          }
          ElMessage.success('创建成功')
          form.value = cloneDeep(baseForm)
        } else if (mode.value === 'modify') {
          const { status } = await saveOrUpdate(formatFormData(form.value))
          if (!status) return
          workFlowStore.setInitState()
          ElMessage.success('修改成功')
        } else {
          // 复制
          const { status } = await copyProcess(formatFormData(form.value))
          if (!status) return
          workFlowStore.setInitState()
          ElMessage.success('复制成功')
        }
        eventbus.$emit('queryTable', null)
        dialogFormVisible.value = false
        formEl.resetFields()
      } finally {
        loading.value = false
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}

function formatFormData(formData: any): saveOrUpdateType {
  const cloneForm = cloneDeep(formData)
  if (mode.value === 'create') {
    cloneForm.id && delete cloneForm.id
    cloneForm.styleId = cloneForm.style[cloneForm.style.length - 1]
    cloneForm.startTime = resetSecond(cloneForm.startTime)
  } else if (mode.value === 'modify') {
    cloneForm.styleId = cloneForm.style[cloneForm.style.length - 1]
  } else {
    // copy
    const sourceId = formData.id
    cloneForm.id && delete cloneForm.id
    cloneForm.sourceId = sourceId
    cloneForm.styleId = cloneForm.style[cloneForm.style.length - 1]
  }
  cloneForm.defApplyUserId = Array.isArray(cloneForm.defApplyUserId)
    ? cloneForm.defApplyUserId[cloneForm.defApplyUserId.length - 1]
    : cloneForm.defApplyUserId
  cloneForm.defApplyUserId[cloneForm.defApplyUserId.length - 1]
  cloneForm.copySendUserIdList = cloneForm.copySendUserIdList.map(
    (e: string[] | string[][]) => (Array.isArray(e) ? e[e.length - 1] : e)
  )
  delete cloneForm.style
  return cloneForm
}

function resetSecond(timeString: string) {
  return timeString.slice(0, -2) + '00'
}

interface Process {
  row?: SaveOrUpdateResult
  mode: 'create' | 'createChildFlow' | 'modify' | 'copy'
}

/**
 * 传入级联option, 和子节点value，返回级联value[],
 * 用于级联回显效率较低，适合级联数据较少时
 */
type Props = {
  value: string
  children: string
}
function findParents(
  options: CascaderOption[],
  childValue: number | string,
  props?: Props
) {
  const path: Array<string | number> = [] // 用来保存父节点路径

  function search(options: CascaderOption[], value: string | number) {
    for (const option of options) {
      // 将当前节点的值加入到路径中
      path.push(option[props?.value || 'value'] as string | number)

      // 检查当前节点是否为目标子节点
      if (option[props?.value || 'value'] === value) {
        return true
      }

      // 如果当前节点有子节点，递归搜索子节点
      if (
        option[props?.children || 'children'] &&
        search(option[props?.children || 'children'] as CascaderOption[], value)
      ) {
        return true
      }

      // 如果当前节点不是目标子节点且没有找到子节点，从路径中移除
      path.pop()
    }
    // 如果搜索整个options都没有找到目标子节点
    return false
  }

  // 在options中开始搜索子节点value
  search(options, childValue)

  // 返回包含所有父节点和子节点value的数组
  return path
}

onMounted(() => {
  eventbus.$on('openCreateFlowDialog', (process: Process) => {
    if (process.mode === 'create') {
      form.value = cloneDeep(baseForm)
      mode.value = 'create'
    } else if (process.mode === 'modify') {
      mode.value = 'modify'
      form.value = { ...process.row }
      form.value.style = findParents(modelOptions.value, process.row!.styleId!)
    } else if (process.mode === 'copy') {
      mode.value = 'copy'
      form.value = { ...process.row, style: [], name: '' }
    }
    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    delete form.value.nodeId
    dialogFormVisible.value = true
  })

  // 创建子流程, 子流程的开始时间等于主流程的预计最早开始时间
  eventbus.$on('createChildFlowDialog', (card: Card) => {
    mode.value = 'createChildFlow'
    form.value = cloneDeep(baseForm)
    form.value.nodeId = card.id!
    const {
      styleId,
      techGroup,
      systemGroup,
      holidayCfg,
      defApplyUserId,
      copySendUserIdList,
    } = workFlowStore.getConfig || {}
    form.value.style = findParents(modelOptions.value, styleId!)
    form.value.techGroup = techGroup
    form.value.systemGroup = systemGroup
    form.value.holidayCfg = holidayCfg.map((e: HolidayEnum) => Number(e))
    form.value.startTime = card.scheduledStartTime
    form.value.endTime = card.scheduledStartTime
    form.value.defApplyUserId = defApplyUserId
    form.value.copySendUserIdList = copySendUserIdList || []
    dialogFormVisible.value = true
    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openCreateFlowDialog')
  eventbus.$off('createChildFlowDialog')
})
</script>

<style lang="scss">
.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
