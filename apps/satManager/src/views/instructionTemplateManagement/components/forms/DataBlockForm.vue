<template>
  <el-form ref="formRef" :model="form" label-width="100px">
    <el-form-item label="卫星">
      <el-select v-model="form.satelliteId" disabled placeholder="请选择卫星" class="w-full">
        <el-option-group
          v-for="group in satelliteList"
          :key="group.name"
          :label="group.name"
        >
          <el-option
            v-for="item in group.options"
            :key="item.id"
            :label="item.cnName"
            :value="item.id"
          />
        </el-option-group>
      </el-select>
    </el-form-item>
    
    <el-form-item label="名称" required prop="name">
      <el-input v-model="form.name" />
    </el-form-item>
    
    <el-form-item label="描述">
      <el-input v-model="form.description" />
    </el-form-item>

    <el-form-item label="详情">
         <div class="w-full">
             <div v-if="!form.dataBlockContentList || form.dataBlockContentList.length === 0" class="text-gray-400 mb-2">
                 暂无数据域
             </div>
             <el-table v-else :data="form.dataBlockContentList" border size="small" class="mb-2">
                 <el-table-column label="数据域模板" prop="name" />
                 <el-table-column label="描述" prop="description" />
                 <el-table-column label="操作" width="80">
                     <template #default="{ $index }">
                         <el-button type="danger" link @click="removeDataContent($index)">删除</el-button>
                     </template>
                 </el-table-column>
             </el-table>
             
             <el-button type="primary" link @click="showContentSelector">+ 新增数据域</el-button>
         </div>
    </el-form-item>

    <el-form-item>
      <div class="w-full text-right">
        <el-button @click="$emit('cancel')">取消</el-button>
        <el-button type="primary" :loading="loading" @click="onSubmit">保存</el-button>
      </div>
    </el-form-item>
  </el-form>
  
  <el-dialog v-model="selectorVisible" title="选择数据域模板" append-to-body>
      <el-table :data="selectableContents" @row-click="selectContent">
          <el-table-column prop="name" label="名称" />
          <el-table-column prop="description" label="描述" />
      </el-table>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import instructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import { useUserStore } from '@/store'

const props = defineProps<{
  data: any
  satelliteList: any[]
}>()

const emit = defineEmits(['success', 'cancel'])

const form = ref<any>({
    satelliteId: '',
    name: '',
    description: '',
    dataBlockContentList: []
})

const loading = ref(false)
const selectorVisible = ref(false)
const selectableContents = ref<any[]>([])

watch(() => props.data, (val) => {
    if (val) {
        form.value = JSON.parse(JSON.stringify(val))
        if (!form.value.dataBlockContentList) form.value.dataBlockContentList = []
    }
}, { immediate: true, deep: true })

const removeDataContent = (index: number) => {
    form.value.dataBlockContentList.splice(index, 1)
}

const showContentSelector = async () => {
    try {
        const res = await instructionTemplateModel.getDataBlockContentTemplateDetails(form.value.satelliteId)
        if (res.data?.data?.info) {
            selectableContents.value = res.data.data.info
        }
        selectorVisible.value = true
    } catch (e) {
        ElMessage.error('获取列表失败')
    }
}

const selectContent = (row: any) => {
    // Avoid duplicates?
    form.value.dataBlockContentList.push(row)
    selectorVisible.value = false
}

const userStore = useUserStore()

const onSubmit = async () => {
    loading.value = true
    try {
        const payload = {
            ...form.value,
            createUserId: form.value.createUserId || userStore.userInfo?.id,
            updateUserId: userStore.userInfo?.id
        }
        // Assuming method exists
        const res = await instructionTemplateModel.saveOrUpdateDataBlockTemplate(payload)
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

