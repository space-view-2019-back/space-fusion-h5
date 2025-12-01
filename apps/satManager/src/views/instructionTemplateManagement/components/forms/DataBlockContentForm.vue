<template>
  <el-form ref="formRef" :model="form" label-width="100px">
    <el-form-item label="卫星">
      <Select
        v-model="form.satelliteId"
        placeholder="请选择卫星"
        class="w-full"
        disabled
      >
        <SelectOption
          v-for="item in satelliteList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </Select>
    </el-form-item>

    <el-form-item label="名称" required prop="name">
      <el-input v-model="form.name" />
    </el-form-item>

    <el-form-item label="描述">
      <el-input v-model="form.description" />
    </el-form-item>

    <el-form-item label="数据域">
      <el-table :data="form.dataList" border size="small">
        <el-table-column label="参数名" prop="paramName">
          <template #default="{ row }">
            <el-input v-model="row.paramName" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="参数代码" prop="paramCode">
          <template #default="{ row }">
            <el-input v-model="row.paramCode" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="类型" prop="dataType">
          <template #default="{ row }">
            <el-select v-model="row.dataType" size="small">
              <el-option label="Int" value="int" />
              <el-option label="Float" value="float" />
              <el-option label="String" value="string" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeField($index)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="mt-2">
        <el-button type="primary" link @click="addField">+ 新增参数</el-button>
      </div>
    </el-form-item>

    <el-form-item>
      <div class="w-full text-right">
        <el-button @click="$emit('cancel')">取消</el-button>
        <el-button type="primary" :loading="loading" @click="onSubmit">
          保存
        </el-button>
      </div>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { useAppStore, useUserStore } from '@common/store'

import { computed, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Select, SelectOption } from '@monorepo/ui'

import instructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'

const props = defineProps<{
  data: any
}>()

const app = useAppStore()

const emit = defineEmits(['success', 'cancel'])

const form = ref<any>({
  satelliteId: '',
  name: '',
  description: '',
  dataList: [],
})

const loading = ref(false)

watch(
  () => props.data,
  (val) => {
    if (val) {
      form.value = JSON.parse(
        JSON.stringify({
          ...val,
          satelliteId: app.satellite?.id,
        })
      )
      if (!form.value.dataList) form.value.dataList = []
    }
  },
  { immediate: true, deep: true }
)

const satelliteList = computed(() => {
  const result = Object.values(app.satelliteGroup)
    .map((group: any) => {
      return group.map((item: any) => {
        return {
          value: item.id,
          label: item.cnName,
        }
      })
    })
    .flat()
  return result
})

const addField = () => {
  form.value.dataList.push({
    paramName: '',
    paramCode: '',
    dataType: 'int',
  })
}

const removeField = (index: number) => {
  form.value.dataList.splice(index, 1)
}

const userStore = useUserStore()

const onSubmit = async () => {
  loading.value = true
  try {
    const payload = {
      ...form.value,
      createUserId: form.value.createUserId || userStore.userInfo?.id,
      updateUserId: userStore.userInfo?.id,
    }
    // Assuming method exists
    const res =
      await instructionTemplateModel.saveOrUpdateDataBlockContentTemplate(
        payload
      )
    if (res.data?.status) {
      ElMessage.success('保存成功')
      emit('success')
    } else {
      ElMessage.error('保存失败')
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('保存失败')
  } finally {
    loading.value = false
  }
}
</script>
