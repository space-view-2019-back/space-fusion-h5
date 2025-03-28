<template>
  <div>
    <Dialog v-model:visible="visible" title="新增会议室" width="844px" />
    <Form :model="form" label-width="120px" class="p-6">
      <FormItem label="会议室名称" required>
        <Input v-model="form.roomName" placeholder="请输入会议室名称" />
      </FormItem>
      <FormItem label="座位人数" required>
        <InputNumber
          v-model="form.capacity"
          :min="1"
          :max="1000"
          placeholder="请输入座位人数"
        />
      </FormItem>
      <FormItem label="设备配置" required>
        <Select v-model="form.equipment" multiple placeholder="请选择设备配置">
          <SelectOption
            v-for="item in equipmentOptions"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </Select>
      </FormItem>
      <FormItem label="内网IP地址">
        <Input v-model="form.ip" placeholder="请输入内网IP地址" />
      </FormItem>
      <FormItem label="所在位置" required>
        <Input v-model="form.location" placeholder="请输入会议室位置" />
      </FormItem>
      <FormItem label="会议室责任人" required>
        <Select
          v-model="form.manager"
          multiple
          placeholder="请选择会议室责任人"
        >
          <SelectOption
            v-for="item in userOptions"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </Select>
      </FormItem>
      <FormItem label="会议室审批人" required>
        <Select
          v-model="form.approver"
          multiple
          placeholder="请选择会议室审批人"
        >
          <SelectOption
            v-for="item in userOptions"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </Select>
      </FormItem>
      <FormItem label="默认抄送人">
        <Select v-model="form.cc" multiple placeholder="请选择默认抄送人">
          <SelectOption
            v-for="item in userOptions"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </Select>
      </FormItem>
      <FormItem label="会议室状态">
        <Switch v-model="form.status" active-text="启用" inactive-text="禁用" />
      </FormItem>
      <FormItem label="备注">
        <Input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注信息"
        />
      </FormItem>
      <FormItem>
        <div class="flex justify-end gap-2">
          <Button @click="visible = false">取消</Button>
          <Button type="primary" @click="handleSubmit">确定</Button>
        </div>
      </FormItem>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

const visible = ref(false)

// 表单数据
const form = reactive({
  roomName: '',
  capacity: 0,
  equipment: [],
  ip: '',
  location: '',
  manager: [],
  approver: [],
  cc: [],
  status: true,
  remark: '',
})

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

defineExpose({
  visible,
})
</script>

<style lang="scss" scoped>
:deep(.el-form) {
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}
</style>
