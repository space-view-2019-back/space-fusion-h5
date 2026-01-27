<template>
  <div>
    <CustomDialog
      v-model:visible="visible"
      modal
      :title="title"
      description=" "
      :tabs="[
        {
          name: 'default',
          label: title == '添加用户' ? '添加条件' : '编辑条件',
          icon: 'file-circle',
        },
      ]"
      @confirm="submit"
      :class="[loading ? 'use-vxe-loading' : '']"
    >
      <Form
        ref="formRef"
        :model="form"
        label-width="100"
        label-position="left"
        :rules="rules"
        v-auto-animate
        class="user-addOrUpdate-dialog-form"
      >
        <FormItem label="手机号" prop="mobile" showType="dialog">
          <Input v-model="form.mobile" />
        </FormItem>
        <FormItem label="昵称" prop="nickname" showType="dialog">
          <Input v-model="form.nickname" />
        </FormItem>
        <FormItem label="性别" prop="gender" required showType="dialog">
          <RadioGroup v-model="form.gender">
            <Radio :value="0" label="男" />
            <Radio :value="1" label="女" />
          </RadioGroup>
        </FormItem>
        <FormItem label="部门" prop="dept" showType="dialog">
          <Cascader
            v-model="form.dept"
            :options="deptList"
            :props="{
              label: 'deptName',
              value: 'id',
            }"
            style="width: 100% !important"
          />
        </FormItem>
        <FormItem label="职位" prop="position" showType="dialog">
          <Input v-model="form.position" />
        </FormItem>
        <FormItem label="角色" prop="role" showType="dialog">
          <Select v-model="form.role">
            <SelectOption
              v-for="item in User.roleList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </Select>
        </FormItem>
        <FormItem label="来源" prop="source" showType="dialog">
          <Select
            v-model="form.source"
            filterable
            allow-create
            default-first-option
            :reserve-keyword="false"
          >
            <SelectOption
              v-for="item in User.sourceList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </Select>
        </FormItem>
        <FormItem label="钉钉号" prop="dingId" showType="dialog">
          <Input v-model="form.dingId" />
        </FormItem>
        <FormItem label="启用API" prop="api">
          <Switch v-model="form.api" />
        </FormItem>
        <FormItem
          label="API账号"
          prop="username"
          showType="dialog"
          v-if="form.api"
        >
          <Input v-model="form.username" />
        </FormItem>
        <FormItem
          label="API密码"
          prop="password"
          showType="dialog"
          v-if="form.api"
        >
          <Input type="password" v-model="form.password" />
        </FormItem>
        <!-- <FormItem label="申请人" prop="applyAt" showType="dialog">
          <Cascader v-model="form.applyAt" :options="userSelect" style="width: 100% !important" filterable />
        </FormItem> -->
      </Form>

      <template #footer>
        <div class="user-dialog-footer">
          <Button type="primary" @click="submit" size="small">保存</Button>
        </div>
      </template>
    </CustomDialog>
  </div>
</template>

<script setup lang="ts">
import {
  nextTick,
  onBeforeUnmount,
  reactive,
  ref,
  watch,
  watchEffect,
} from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  Cascader,
  BaseDialog as CustomDialog,
  Form,
  FormItem,
  Input,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import { deptListApi } from '../../../api/sat-basic/dept'
import { getDingInfoApi } from '../../../api/sat-basic/ding'
import {
  checkUserUniqueApi,
  createOrUpdateUser,
  getSourceListApi,
  getUserSelectList,
} from '../../../api/sat-basic/UserModel'
import { useUserStore } from '../../../store'
import Bus from '../../../utils/eventbus'

const User = useUserStore()

const visible = ref(false)

const formRef = ref<FormInstance>()
const form = reactive<any>({
  id: null,
  nickname: '',
  mobile: '',
  dept: '',
  role: '',
  position: '',
  dingId: '',
  source: '',
  gender: 1,
  api: false,
  password: '',
  username: '',
  applyAt: '',
  avatar: '',
})

/**
 * 校验手机号
 */
const mobileValidator = (_: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请输入手机号'))
  } else if (!/^1\d{2}\d{4}\d{4}$/.test(value)) {
    callback(new Error('请输入正确的手机号'))
  } else {
    callback()
  }
}

/**
 * 校验API账号
 */
const checkUserName = (_: any, value: any, callback: any) => {
  if (value) {
    checkUserUniqueApi(value, form.id).then((e) => {
      if (e.info) {
        callback(new Error('API账号重复'))
      } else {
        callback()
      }
    })
  } else {
    callback()
  }
}

const rules = ref<FormRules>({
  mobile: [
    {
      required: true,
      validator: mobileValidator,
      trigger: 'blur',
    },
  ],
  nickname: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  dept: [{ required: true, message: '请选择部门', trigger: 'change' }],
  position: [
    {
      required: true,
      message: '请输入职位',
      trigger: 'blur',
    },
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  source: [{ required: true, message: '请选择来源', trigger: 'change' }],
  // dingId: [
  //   {
  //     required: true,
  //     message: '请输入钉钉号',
  //     trigger: 'blur',
  //   },
  // ],
  username: [
    {
      required: false,
      validator: checkUserName,
      trigger: 'blur',
    },
  ],
})

const title = ref('添加用户')
const loading = ref(false)

const deptList: any = ref([])

const currentUser = ref()
Bus.$on('openAddUserDialog', (data: { type: string; data: any }) => {
  restData()
  visible.value = true
  nextTick(() => {
    formRef.value?.clearValidate()
  })

  if (data.type == 'edit') {
    title.value = '编辑用户'
    setData(data.data)
  }
  if (data.type == 'add') {
    title.value = '添加用户'
  }

  currentUser.value = data
})

onBeforeUnmount(() => {
  Bus.$off('openAddUserDialog')
})

/**
 * 获取钉钉信息
 */
const getDDInfo = async () => {
  if (form.mobile) {
    const res = await getDingInfoApi(form.mobile)
    if (res.status && res.info) {
      form.position = res.info.position
      form.nickname = res.info.nickName
      form.dept = res.info.deptPathList
      // @ts-ignore
      form.source = User.sourceList.find((i: any) => i.label == res.info.source)
      form.dingId = res.info.dingId
      form.avatar = res.info.avatar
      // form.source = data.source
      // form.dept = deptList.value.find((i: any) => i.dingId == data.dingId)
    }

    if (!res.status) {
      ElMessage.error(res.msg)
    }
  }
}

/**
 * 校验用户的唯一性
 */
const checkUserUnique = async () => {
  if (form.mobile) {
    const res = await checkUserUniqueApi(form.mobile, form.id)

    if (res.info) {
      ElMessage.error('该手机号已存在')
    } else if (title.value == '添加用户') {
      getDDInfo()
    }
  }
}

const mobileRule = /^1\d{2}\d{4}\d{4}$/
watchEffect(() => {
  if (form.mobile && !mobileRule.test(form.mobile)) {
    return
  }
  checkUserUnique()
})

/**
 * 保存
 */
const submit = async () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      // 表单验证通过，执行提交逻辑
      const params = {
        id: form.id,
        username: form.username,
        password: form.password,
        nickname: form.nickname,
        mobile: form.mobile,
        // avatar: ,
        position: form.position,
        deptIds: [form.dept],
        applyAt: form.applyAt,
        dingId: form.dingId,
        gender: form.gender,
        source: form.source,
        avatar: form.avatar,
        role: form.role,
      }

      if (Array.isArray(form.applyAt) && form.applyAt.length) {
        params.applyAt = form.applyAt[form.applyAt.length - 1]
      }
      // @ts-ignore
      if (Array.isArray(form.dept) && form.dept.length) {
        // @ts-ignore
        params.deptIds = [form.dept[form.dept.length - 1]]
      }

      loading.value = true
      // 在这里添加提交表单的逻辑
      try {
        // @ts-ignore
        const res = await createOrUpdateUser(params)

        if (res.status) {
          ElMessage.success('保存成功')
          visible.value = false
          Bus.$emit('refreshUserList')
        } else {
          ElMessage.error(res.msg)
        }
      } catch (error) {
        console.error('Error submitting form:', error)
        ElMessage.error('保存失败')
      } finally {
        loading.value = false
      }
    }
  })
}
const restData = () => {
  form.username = ''
  form.password = ''
  form.nickname = ''
  form.mobile = ''
  form.position = ''
  form.dept = ''
  form.role = ''
  form.applyAt = ''
  form.dingId = ''
  form.source = ''
  form.gender = 1
  form.api = false
  form.id = null
  form.avatar = ''
}

watch([() => visible.value], () => {
  if (visible.value) {
    getDeptList()
    userSelectList()
  } else {
    deptList.value = []
    restData()
    getSourceList()
  }
})

const setData = (data: any) => {
  form.username = data.username
  form.password = data.password
  form.nickname = data.nickname
  form.mobile = data.mobile
  form.position = data.position
  // form.dept = data.dept
  form.role = String(data.role)
  form.applyAt = data.applyAt
  form.dingId = data.dingId
  form.source = data.source
  form.gender = data.gender
  form.avatar = data.avatar
  // form.dept = data.deptPathList
  form.dept = data.deptId
  form.id = data.id

  if (form.role || form.role == '0') {
    // @ts-ignore
    form.role = User.roleList.find((i: any) => i.value == data.role)?.value
  }

  if (data.source) {
    // @ts-ignore
    form.source = User.sourceList.find(
      (i: any) => i.label == data.source
    )?.value
  }

  if (typeof data.applyAt == 'string') {
    // @ts-ignore
    form.applyAt = [data.applyAt]
  }

  if (form.username && form.password) {
    form.api = true
  }
}
/**
 * 获取部门列表
 */
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    deptList.value = res.info
  }
}

/**
 * 获取用户下拉列表
 */
const userSelect = ref<any>([])
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    userSelect.value = res.info
  }
}

/**
 * 获取来源列表
 */
const getSourceList = async () => {
  const res = await getSourceListApi()
  if (res.status) {
    User.setSourceList(res.info)
  }
}
</script>

<style scoped lang="scss">
.user-addOrUpdate-dialog-form {
  padding-left: 20px !important;
}

.user-dialog-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 10px;

  :deep(button) {
    width: 120px;
    height: 28px;
  }
}
</style>
