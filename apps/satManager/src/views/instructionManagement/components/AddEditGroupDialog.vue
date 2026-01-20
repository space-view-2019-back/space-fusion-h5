<template>
  <div class="add-edit-group">
    <el-dialog
      v-model="visible"
      :title="mode === 'add' ? '添加分组' : '编辑分组'"
      width="632px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="分组代号" prop="code">
          <el-input v-model="form.code" size="small" />
        </el-form-item>
        <el-form-item label="分组名称" prop="name">
          <el-input v-model="form.name" size="small" />
        </el-form-item>
        <el-form-item label="分组说明" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="6" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-popconfirm
            v-if="mode === 'edit'"
            title="是否确认删除？"
            @confirm="removeGroup(form.id)"
          >
            <template #reference>
              <el-button
                class="del-button"
                type="danger"
                size="small"
                v-auth="['删除指令分组', route, satellite?.id]"
              >
                删除
              </el-button>
            </template>
          </el-popconfirm>
          <el-button size="small" @click="visible = false">取 消</el-button>
          <el-button
            type="primary"
            size="small"
            :loading="loading"
            @click="saveOrUpdateGroup"
            v-auth="['新增或编辑指令分组', route, satellite?.id]"
          >
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionGroupApi } from '@/utils/generatedRequest'

import type { InstructionGroup } from '../types'

const appStore = useAppStore()
const satellite = computed(() => appStore.satellite)
const route = useRoute()
const formRef = ref<FormInstance>()
const visible = ref(false)
const loading = ref(false)
const mode = ref<'add' | 'edit'>('add')

const form = reactive<Partial<InstructionGroup>>({
  code: '', // 代号
  name: '', // 名称
  description: '',
})

const rules = reactive<FormRules>({
  code: [{ required: true, message: '请输入分组代号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入分组名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入分组说明', trigger: 'blur' }],
})

/**
 * 新建或编辑分组
 */
const saveOrUpdateGroup = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    const params: any = {
      satelliteId: satellite.value?.id,
      ...form,
    }

    loading.value = true
    try {
      const response =
        await instructionGroupApi.instructionGroupControllerSaveOrUpdate(params)
      if (response.data.status) {
        const message = params.id ? '编辑' : '添加'
        ElMessage.success(`${message}分组成功`)
        visible.value = false
        eventbus.$emit('updateGroupList', {
          mode: 'saveOrUpdate',
          groupId: null,
        })
      }
    } catch (error) {
      console.error('保存分组失败:', error)
    } finally {
      loading.value = false
    }
  })
}

/**
 * 删除分组
 */
const removeGroup = async (groupId?: string) => {
  if (!groupId) return

  try {
    const response =
      await instructionGroupApi.instructionGroupControllerRemove(groupId)
    if (response.data.status) {
      ElMessage.success('删除成功')
      visible.value = false
      eventbus.$emit('updateGroupList', {
        mode: 'remove',
        groupId,
      })
    }
  } catch (error) {
    console.error('删除分组失败:', error)
  }
}

/**
 * 打开添加或编辑对话框
 */
const handleAddOrEditGroup = (row: Partial<InstructionGroup>) => {
  if (row.id) {
    mode.value = 'edit'
    Object.assign(form, row)
  } else {
    mode.value = 'add'
    form.code = ''
    form.name = ''
    form.description = ''
    form.id = undefined
  }
  visible.value = true
}

onMounted(() => {
  eventbus.$on('addOrEditGroup', handleAddOrEditGroup)
})

onUnmounted(() => {
  eventbus.$off('addOrEditGroup')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  .el-dialog__body {
    padding: 10px 20px;
  }

  .el-input {
    width: 70%;
  }

  .el-textarea {
    width: 90%;
  }

  .dialog-footer {
    position: relative;

    .del-button {
      position: absolute;
      left: 0;
    }
  }
}
</style>
