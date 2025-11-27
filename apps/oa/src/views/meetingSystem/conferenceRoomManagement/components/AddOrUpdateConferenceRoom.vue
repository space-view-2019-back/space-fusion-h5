<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      :close-on-click-modal="false"
      :title="type === 'add' ? '添加会议室' : '编辑会议室'"
    >
      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="200px"
        :class="{
          'mobile-conference-form': app.isMobile,
          'conference-form': !app.isMobile,
        }"
        label-position="left"
        :autoItemWidth="true"
      >
        <FormItem label="会议室头像" required prop="pic" showType="dialog">
          <!-- 格式限制为JPG/PNG/JPEG格式，大小不能超过2MB -->
          <div
            class="ml-auto flex h-[150px] w-[300px] items-center justify-end"
          >
            <img
              v-if="fileList.length == 0 && form.pic"
              :src="form.pic"
              class="h-[100px] w-[100px] rounded-md"
            />
            <Upload
              v-if="hasEditAuth"
              ref="uploadRef"
              class="ml-4 !w-1/2"
              :class="{
                'custom-upload-container-active': fileList.length > 0,
                'custom-upload-container': fileList.length === 0,
                'edit-upload-container': type === 'add',
              }"
              v-model:file-list="fileList"
              :multiple="false"
              :accept="'.jpg,.png,.jpeg'"
              list-type="picture-card"
              :auto-upload="false"
              buttonText="点击上传"
              :limit="2"
              @change="handleChange"
              @remove="handleRemove"
            />
            <Button
              link
              type="danger"
              class="remove-btn"
              @click="handleRemove"
              v-if="fileList.length > 0"
            >
              <SvgIcon icon-class="remove" size="20px" />
            </Button>
          </div>
        </FormItem>
        <FormItem label="会议室名称" required prop="name" showType="dialog">
          <Input
            :disabled="!hasEditAuth"
            v-model="form.name"
            class="ml-auto max-w-1/2"
            placeholder="请输入会议室名称"
          />
        </FormItem>
        <FormItem label="会议室位置" required prop="location" showType="dialog">
          <Input
            :disabled="!hasEditAuth"
            class="ml-auto max-w-1/2"
            v-model="form.location"
            placeholder="请输入会议室位置"
          />
        </FormItem>
        <FormItem
          label="坐席人数（人）"
          required
          prop="chairNum"
          showType="dialog"
        >
          <InputNumber
            :disabled="!hasEditAuth"
            class="ml-auto max-w-1/2"
            v-model="form.chairNum"
            :min="1"
            :max="1000"
            placeholder="请输入座位人数"
          />
        </FormItem>
        <FormItem
          label="设备配置"
          required
          prop="meetingRoomDeviceIds"
          showType="dialog"
        >
          <SelectV2
            :disabled="!hasEditAuth"
            v-model="form.meetingRoomDeviceIds"
            class="ml-auto max-w-1/2"
            :options="meetingDeviceConfigList"
            multiple
            clearable
            :props="{
              label: 'name',
              value: 'id',
            }"
          />
        </FormItem>
        <FormItem label="内网IP地址" showType="dialog">
          <Input
            :disabled="!hasEditAuth"
            class="ml-auto max-w-1/2"
            v-model="form.internalIpAddress"
            placeholder="请输入内网IP地址"
          />
        </FormItem>

        <CustomFormItem
          :disabled="!hasEditAuth"
          v-model="form.responsibleUserIds"
          form-type="userSelect"
          label="会议室责任人"
          placeholder="请选择"
          showType="dialog"
          :isMobile="app.isMobile"
          prop="responsibleUserIds"
          :options="MSStore.userSelect"
          :userNicknameMap="MSStore.userNicknameMap"
        />
        <!-- <FormItem
          label="会议室责任人"
          required
          prop="responsibleUserIds"
          showType="dialog"
        >
          <Cascader
            v-if="!app.isMobile"
            :disabled="!hasEditAuth"
            v-model="form.responsibleUserIds"
            :options="userSelectList"
            :props="cascaderProps"
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            filterable
            class="ml-auto !w-1/2"
          />
          <TreeSelect
            v-else
            :disabled="!hasEditAuth"
            v-model="form.responsibleUserIds"
            :data="userSelectList"
            filterable
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            show-checkbox
            multiple
            clearable
          />
        </FormItem> -->

        <CustomFormItem
          :disabled="!hasEditAuth"
          v-model="form.applyCopyUserIds"
          form-type="userSelect"
          label="会议室默认抄送人"
          placeholder="请选择"
          showType="dialog"
          :isMobile="app.isMobile"
          prop="applyCopyUserIds"
          :options="MSStore.userSelect"
          :userNicknameMap="MSStore.userNicknameMap"
        />
        <!-- <FormItem
          label="会议室默认抄送人"
          prop="applyCopyUserIds"
          showType="dialog"
        >
          <Cascader
            v-if="!app.isMobile"
            :disabled="!hasEditAuth"
            v-model="form.applyCopyUserIds"
            :options="userSelectList"
            :props="cascaderProps"
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            filterable
            isPinyinMatch
            class="ml-auto !w-1/2"
          />
          <TreeSelect
            v-else
            :disabled="!hasEditAuth"
            v-model="form.applyCopyUserIds"
            :data="userSelectList"
            filterable
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            show-checkbox
            multiple
            clearable
          />
        </FormItem> -->

        <CustomFormItem
          :disabled="!hasEditAuth"
          v-model="form.serviceStaffUserIds"
          form-type="userSelect"
          label="会议室服务人员"
          placeholder="请选择"
          showType="dialog"
          :isMobile="app.isMobile"
          prop="serviceStaffUserIds"
          :options="MSStore.userSelect"
          :userNicknameMap="MSStore.userNicknameMap"
        />

        <!-- <FormItem
          label="会议室服务人员"
          prop="serviceStaffUserIds"
          showType="dialog"
        >
          <Cascader
            v-if="!app.isMobile"
            :disabled="!hasEditAuth"
            v-model="form.serviceStaffUserIds"
            :options="userSelectList"
            :props="cascaderProps"
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            filterable
            class="ml-auto !w-1/2"
          />
          <TreeSelect
            v-else
            :disabled="!hasEditAuth"
            v-model="form.serviceStaffUserIds"
            :data="userSelectList"
            filterable
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            show-checkbox
            multiple
            clearable
          />
        </FormItem> -->
        <FormItem label="需要审批" prop="needApply" showType="dialog">
          <Switch
            :disabled="!hasEditAuth"
            class="ml-auto max-w-1/2"
            v-model="form.needApply"
            :active-value="true"
            :inactive-value="false"
            active-text="是"
            inactive-text="否"
          />
        </FormItem>

        <CustomFormItem
          :disabled="!hasEditAuth"
          v-model="form.applyUserIds"
          form-type="userSelect"
          label="会议室审批人"
          placeholder="请选择"
          showType="dialog"
          :isMobile="app.isMobile"
          prop="applyUserIds"
          :options="MSStore.userSelect"
          :userNicknameMap="MSStore.userNicknameMap"
        />

        <!-- <FormItem
          v-if="form.needApply"
          label="会议室审批人"
          required
          prop="applyUserIds"
          showType="dialog"
        >
          <Cascader
            v-if="!app.isMobile"
            :disabled="!hasEditAuth"
            v-model="form.applyUserIds"
            :options="userSelectList"
            :props="cascaderProps"
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            filterable
            isPinyinMatch
            class="ml-auto !w-1/2"
          />
          <TreeSelect
            v-else
            :disabled="!hasEditAuth"
            v-model="form.applyUserIds"
            :data="userSelectList"
            filterable
            :show-all-levels="false"
            collapse-tags
            :max-collapse-tags="10"
            show-checkbox
            multiple
            clearable
          />
        </FormItem> -->
        <FormItem label="备注" prop="remark" showType="dialog">
          <Input
            :disabled="!hasEditAuth"
            class="ml-auto max-w-1/2"
            v-model="form.remark"
            type="textarea"
            :rows="1"
            placeholder="请输入备注信息"
          />
        </FormItem>
      </Form>
      <template #footer>
        <div
          class="mt-4 flex w-full gap-2"
          :class="{
            'fixed right-0 bottom-4 left-0 bg-(--bg-page) p-[8px]':
              app.isMobile,
          }"
        >
          <Popconfirm
            v-if="type === 'update'"
            title="确定删除会议室吗？"
            @confirm="handleDelete"
          >
            <template #reference>
              <Button
                class="mr-auto"
                type="danger"
                v-auth="['删除', useRoute()]"
              >
                删除会议室
              </Button>
            </template>
          </Popconfirm>

          <Button class="ml-auto" @click="visible = false">取消</Button>
          <Button
            type="primary"
            @click="handleSubmit"
            :loading="loading"
            :disabled="!hasEditAuth"
          >
            确定
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { uploadFileApi } from '@common/api/sat-basic/file'
import { hasAuth } from '@common/directive/vAuth'
import {
  removeMeetingRoomApi,
  saveMeetingRoomApi,
} from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useAppStore, useMeetingSystemStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  Popconfirm,
  SelectV2,
  Switch,
  TreeSelect,
  Upload,
} from '@monorepo/ui'

const app = useAppStore()
const MSStore = useMeetingSystemStore()

const meetingDeviceConfigList = computed(() => {
  return MSStore.meetingDeviceConfigList
})

const userSelectList = computed(() => {
  return MSStore.userSelect
})

const visible = ref(false)

const type = ref<'add' | 'update'>('add')

const cascaderProps = { multiple: true }

/**
 * 会议室是否被锁定
 */
const hasEditAuth = computed(() => {
  return hasAuth('编辑', useRoute())
})

// 表单数据
const form = reactive<any>({
  name: '',
  chairNum: 0,
  meetingRoomDeviceIds: [],
  internalIpAddress: '',
  location: '',
  responsibleUserIds: [],
  applyUserIds: [],
  applyCopyUserIds: [],
  needApply: true,
  // lockSign: false,
  serviceStaffUserIds: [],
  remark: '',
  pic: '',
})

const formRef = ref<any>(null)

const rules = computed(() => {
  const _rules: any = {
    name: [{ required: true, message: '请输入会议室名称' }],
    chairNum: [{ required: true, message: '请输入座位人数' }],
    meetingRoomDeviceIds: [{ required: true, message: '请选择设备配置' }],
    location: [{ required: true, message: '请输入会议室位置' }],
    responsibleUserIds: [{ required: true, message: '请选择会议室责任人' }],
    applyUserIds: [{ required: true, message: '请选择会议室审批人' }],
    // applyCopyUserIds: [{ required: true, message: '请选择默认抄送人' }],
    needApply: [{ required: true, message: '请选择是否需要审批' }],
    // lockSign: [{ required: true, message: '请选择会议室状态' }],
    serviceStaffUserIds: [{ required: true, message: '请选择会议室服务人员' }],
  }

  if (!form.needApply) {
    delete _rules['applyUserIds']
  }

  return _rules
})

// 提交表单 加载中
const loading = ref(false)
const handleSubmit = async () => {
  loading.value = true
  if (fileList.value.length === 0 && !form.pic) {
    ElMessage.error('请上传会议室头像')
    loading.value = false
    return
  }
  if (fileList.value.length > 0) {
    try {
      const promise = fileList.value.map(async (item: any) => {
        return await uploadFileApi(app.systemId || '', item.raw)
      })
      const res = await Promise.all<any>(promise)
      if (res[0].status) {
        form.pic = res[0].info
      } else {
        ElMessage.error('会议室头像上传失败')
        return
      }
    } catch (error) {
      loading.value = false
    }
  }
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      const params = cloneDeep(form)
      if (Array.isArray(params.responsibleUserIds[0])) {
        // 取叶子节点的值
        params.responsibleUserIdList = params.responsibleUserIds.map(
          (item: string[]) => item[item.length - 1]
        )
      } else {
        params.responsibleUserIdList = params.responsibleUserIds
      }
      if (!form.needApply) {
        params.applyUserIdList = []
      } else if (Array.isArray(params.applyUserIds[0])) {
        params.applyUserIdList = params.applyUserIds.map(
          (item: string[]) => item[item.length - 1]
        )
      } else {
        params.applyUserIdList = params.applyUserIds
      }
      if (Array.isArray(params.applyCopyUserIds[0])) {
        params.applyCopyUserIdList = params.applyCopyUserIds.map(
          (item: string[]) => item[item.length - 1]
        )
      } else {
        params.applyCopyUserIdList = params.applyCopyUserIds
      }
      if (Array.isArray(params.serviceStaffUserIds[0])) {
        params.serviceStaffUserIdList = params.serviceStaffUserIds.map(
          (item: string[]) => item[item.length - 1]
        )
      } else {
        params.serviceStaffUserIdList = params.serviceStaffUserIds
      }
      const { status } = await saveMeetingRoomApi(params)
      if (status) {
        ElMessage.success('操作成功')
        visible.value = false
        resetForm()
        eventbus.$emit('updateRoomList')
      }
    }
    loading.value = false
  })
}

const handleDelete = async () => {
  const { status } = await removeMeetingRoomApi(form.id)
  if (status) {
    ElMessage.success('删除成功')
    visible.value = false
    eventbus.$emit('updateRoomList')
  }
}

const openAddOrUpdateConferenceRoom = (data?: any) => {
  visible.value = true
  if (data) {
    type.value = 'update'
    form.id = data.id
    form.name = data.name
    form.chairNum = data.chairNum
    form.meetingRoomDeviceIds = data.meetingRoomDeviceIds
    form.internalIpAddress = data.internalIpAddress
    form.location = data.location
    form.responsibleUserIds = data.responsibleUserIds
    form.applyUserIds = data.applyUserIds
    form.applyCopyUserIds = data.applyCopyUserIds
    form.lockSign = data.lockSign
    form.serviceStaffUserIds = data.serviceStaffUserIds
    form.needApply = data.needApply
    form.remark = data.remark
    form.pic = data.pic
    setTimeout(() => {
      uploadRef.value?.clearFiles()
    }, 50)
  } else {
    type.value = 'add'
    resetForm()
  }
}

const resetForm = () => {
  form.id = undefined
  form.name = ''
  form.chairNum = 0
  form.meetingRoomDeviceIds = []
  form.internalIpAddress = ''
  form.location = ''
  form.responsibleUserIds = []
  form.applyUserIds = []
  form.applyCopyUserIds = []
  form.lockSign = false
  form.serviceStaffUserIds = []
  form.needApply = false
  form.applyCopyUserIds = []
  form.remark = ''
  form.pic = ''
  fileList.value = []
  setTimeout(() => {
    formRef.value?.clearValidate()
    uploadRef.value?.clearFiles()
  }, 50)
}

const fileList = ref<any[]>([])
// const beforeUpload: UploadProps['beforeUpload'] = (rawFile) => {
//   debugger
//   if (
//     rawFile.type !== 'image/jpeg' &&
//     rawFile.type !== 'image/png' &&
//     rawFile.type !== 'image/jpg'
//   ) {
//     ElMessage.error('会议室头像必须为JPG/PNG/JPEG格式!')
//     return false
//   } else if (rawFile.size / 1024 / 1024 > 2) {
//     ElMessage.error('会议室头像大小不能超过2MB!')
//     fileList.value = []
//     return false
//   }
//   return true
// }

const uploadRef = ref<any>(null)
const handleChange = (file: any) => {
  if (
    file.raw.type !== 'image/jpeg' &&
    file.raw.type !== 'image/png' &&
    file.raw.type !== 'image/jpg'
  ) {
    ElMessage.error('会议室头像必须为JPG/PNG/JPEG格式!')
    setTimeout(() => {
      uploadRef.value?.clearFiles()
    }, 50)
    return
  }
  if (file.size / 1024 / 1024 > 2) {
    ElMessage.error('会议室头像大小不能超过2MB!')
    handleRemove()
    return
  }
  handleRemove()

  setTimeout(() => {
    fileList.value = []
    fileList.value.push(file)
  }, 300)
}

const handleRemove = () => {
  fileList.value = []
  setTimeout(() => {
    uploadRef.value?.clearFiles()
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
// :deep(.el-dialog) {
//   margin-top: 5vh;
// }
:deep(.conference-form) {
  height: calc(100vh - 150px);
  padding: 12px 20%;
  overflow-y: auto;
}

:deep(.mobile-conference-form) {
  height: calc(100vh - 150px);
  width: 100% !important;
  padding: 0 12px;
  overflow-y: auto;
}

:deep(.custom-upload-container) {
  .action-buttons {
    display: none;
  }
  .el-upload-list__item-actions {
    display: none !important;
  }
}
:deep(.custom-upload-container) {
  position: relative;
  padding-left: 60px;
}
:deep(.custom-upload-container-active) {
  position: relative;
  padding-left: 60px;
  .el-upload--picture-card {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.3s ease;
    &:hover {
      opacity: 1;
      transition: opacity 0.3s ease;
    }
  }
}
:deep(.edit-upload-container) {
  opacity: 0.5 !important;
}
.remove-btn {
  transition: all 0.3s ease;
  position: absolute;
  top: 26px;
  right: -10px;
  z-index: 1;
  padding: 0px !important;
  background-color: #fff !important;
}
</style>
