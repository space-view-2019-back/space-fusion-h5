<template>
  <div>
    <Dialog
      v-model:visible="visible"
      width="844px"
      :close-on-click-modal="false"
      :title="type === 'add' ? '添加会议室' : '编辑会议室'"
    >
      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="200px"
        class="p-6"
        label-position="left"
      >
        <FormItem label="会议室名称" required prop="roomName" showType="dialog">
          <Input
            v-model="form.roomName"
            class="ml-auto max-w-1/2"
            placeholder="请输入会议室名称"
          />
        </FormItem>
        <FormItem label="座位人数" required prop="capacity" showType="dialog">
          <InputNumber
            class="ml-auto max-w-1/2"
            v-model="form.capacity"
            :min="1"
            :max="1000"
            placeholder="请输入座位人数"
          />
        </FormItem>
        <FormItem label="设备配置" required prop="equipment" showType="dialog">
          <Select
            v-model="form.equipment"
            multiple
            placeholder="请选择设备配置"
            class="ml-auto max-w-1/2"
          >
            <SelectOption
              v-for="item in equipmentOptions"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            />
          </Select>
        </FormItem>
        <FormItem label="内网IP地址" showType="dialog">
          <Input
            class="ml-auto max-w-1/2"
            v-model="form.ip"
            placeholder="请输入内网IP地址"
          />
        </FormItem>
        <FormItem label="所在位置" required prop="location" showType="dialog">
          <Input
            class="ml-auto max-w-1/2"
            v-model="form.location"
            placeholder="请输入会议室位置"
          />
        </FormItem>
        <FormItem
          label="会议室责任人"
          required
          prop="manager"
          showType="dialog"
        >
          <!-- <Select
            v-model="form.manager"
            multiple
            placeholder="请选择会议室责任人"
            class="ml-auto max-w-1/2"
          >
            <SelectOption
              v-for="item in userOptions"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            />
          </Select>
           -->
          <Cascader
            v-model="form.manager"
            :options="deptList"
            :props="props"
            collapse-tags
            collapse-tags-tooltip
            :show-all-levels="false"
            :max-collapse-tags="2"
            class="ml-auto !w-1/2"
          />
        </FormItem>
        <FormItem
          label="会议室审批人"
          required
          prop="approver"
          showType="dialog"
        >
          <Select
            v-model="form.approver"
            multiple
            placeholder="请选择会议室审批人"
            class="ml-auto max-w-1/2"
          >
            <SelectOption
              v-for="item in userOptions"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            />
          </Select>
        </FormItem>
        <FormItem label="会议室默认抄送" required prop="cc" showType="dialog">
          <Select
            v-model="form.cc"
            multiple
            placeholder="请选择默认抄送人"
            class="ml-auto max-w-1/2"
          >
            <SelectOption
              v-for="item in userOptions"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            />
          </Select>
        </FormItem>
        <FormItem label="会议室状态" prop="status" showType="dialog">
          <Switch
            class="ml-auto max-w-1/2"
            v-model="form.status"
            active-text="启用"
            inactive-text="禁用"
          />
        </FormItem>
        <!-- 会议室服务人员 -->
        <FormItem label="会议室服务人员" prop="serviceStaff" showType="dialog">
          <Select
            v-model="form.serviceStaff"
            multiple
            placeholder="请选择会议室服务人员"
            class="ml-auto max-w-1/2"
          >
            <SelectOption
              v-for="item in userOptions"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            />
          </Select>
        </FormItem>
        <FormItem label="备注" prop="remark" showType="dialog">
          <Input
            class="ml-auto max-w-1/2"
            v-model="form.remark"
            type="textarea"
            :rows="1"
            placeholder="请输入备注信息"
          />
        </FormItem>
      </Form>
      <template #footer>
        <div class="mt-4 flex w-full gap-2">
          <Popconfirm title="确定删除会议室吗？" @confirm="handleDelete">
            <template #reference>
              <Button v-if="type === 'update'" class="mr-auto" type="danger">
                删除会议室
              </Button>
            </template>
          </Popconfirm>

          <Button class="ml-auto" @click="visible = false">取消</Button>
          <Button type="primary" @click="handleSubmit">确定</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import {
  Button,
  Cascader,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  Popconfirm,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

const visible = ref(false)

const type = ref<'add' | 'update'>('add')

const props = { multiple: true }

const deptList = computed(() => useUserStore().deptList)

// 表单数据
const form = reactive<any>({
  roomName: '',
  capacity: 0,
  equipment: [],
  ip: '',
  location: '',
  manager: [],
  approver: [],
  cc: [],
  status: true,
  serviceStaff: [],
  remark: '',
})

const formRef = ref<any>(null)

const rules = {
  roomName: [{ required: true, message: '请输入会议室名称' }],
  capacity: [{ required: true, message: '请输入座位人数' }],
  equipment: [{ required: true, message: '请选择设备配置' }],
  location: [{ required: true, message: '请输入会议室位置' }],
  manager: [{ required: true, message: '请选择会议室责任人' }],
  approver: [{ required: true, message: '请选择会议室审批人' }],
  cc: [{ required: true, message: '请选择默认抄送人' }],
  status: [{ required: true, message: '请选择会议室状态' }],
  serviceStaff: [{ required: true, message: '请选择会议室服务人员' }],
}

// 设备选项
const equipmentOptions = [
  { label: '投影仪', value: 'projector' },
  { label: '外网视频会议', value: 'external_video' },
  { label: '局域网电话', value: 'lan_phone' },
  { label: '无纸化会议', value: 'paperless' },
  { label: '电子白板', value: 'whiteboard' },
]

// 用户选项（模拟数据）
const userOptions = [
  { label: '张三', value: 'zhangsan' },
  { label: '李四', value: 'lisi' },
  { label: '王五', value: 'wangwu' },
]

// 提交表单
const handleSubmit = () => {
  console.log('提交表单:', form)
  visible.value = false
}

const handleDelete = () => {
  console.log('删除会议室:', form)
  visible.value = false
}

const openAddOrUpdateConferenceRoom = (data?: any) => {
  console.log('openAddOrUpdateConferenceRoom', data)
  visible.value = true
  if (data) {
    type.value = 'update'
    form.id = data.id
    form.roomName = data.roomName
    form.capacity = data.capacity
    form.equipment = data.equipment
    form.ip = data.ip
    form.location = data.location
    form.manager = data.manager
    form.approver = data.approver
    form.cc = data.cc
    form.status = data.status
    form.serviceStaff = data.serviceStaff
    form.remark = data.remark
  } else {
    type.value = 'add'
    // 重置数据和表单验证
    if (form.id) {
      resetForm()
    }
  }
}

const resetForm = () => {
  form.id = undefined
  form.roomName = ''
  form.capacity = 0
  form.equipment = []
  form.ip = ''
  form.location = ''
  form.manager = []
  form.approver = []
  form.cc = []
  form.status = true
  form.serviceStaff = []
  form.remark = ''

  setTimeout(() => {
    formRef.value?.clearValidate()
  }, 50)
}

onMounted(() => {
  eventbus.$on('openAddOrUpdateConferenceRoom', openAddOrUpdateConferenceRoom)
})
onBeforeUnmount(() => {
  eventbus.$off('openAddOrUpdateConferenceRoom')
})

defineExpose({
  visible,
  openAddOrUpdateConferenceRoom,
})
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  margin-top: 10vh;
}
:deep(.el-form) {
  max-height: calc(80vh - 100px);
  overflow-y: auto;
}
</style>
