<template>
  <Dialog
    title="编辑卫星"
    v-model:visible="dialogVisible"
    width="70%"
    :before-close="handleClose"
    destroy-on-close
    class="edit-satellite-dialog"
  >
    <div class="dialog-content">
      <!-- 左侧卫星图片 -->
      <div class="satellite-avatar-section">
        <div class="avatar-container">
          <el-image
            :src="formData.avatar || defaultAvatar"
            fit="cover"
            class="avatar-image"
          >
            <template #error>
              <div class="image-slot">
                <el-icon><Picture /></el-icon>
              </div>
            </template>
          </el-image>
          <el-upload
            :auto-upload="false"
            :show-file-list="false"
            :on-change="handleAvatarChange"
            :before-upload="beforeAvatarUpload"
            accept="image/*"
          >
            <el-button
              type="primary"
              :icon="Upload"
              :loading="uploadLoading"
              class="upload-btn"
            >
              更换图片
            </el-button>
          </el-upload>
        </div>
        <div class="satellite-basic-info">
          <h3>{{ formData.cnName }}</h3>
          <p class="info-item">
            <span class="label">英文名：</span>
            {{ formData.enName || '-' }}
          </p>
          <p class="info-item">
            <span class="label">编目号：</span>
            {{ formData.catalogNumber || '-' }}
          </p>
          <p class="info-item">
            <span class="label">发射时间：</span>
            {{ formData.launchTime || '-' }}
          </p>
          <p class="info-item text-(--text-placeholder)">
            <span class="label text-(--text-placeholder)">数据更新时间：</span>
            {{ formData.updateTime || '-' }}
          </p>
        </div>
      </div>

      <!-- 右侧表单区域 -->
      <div class="form-section">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-width="140px"
          label-position="left"
        >
          <el-tabs v-model="activeTab" type="border-card">
            <!-- 基础配置 -->
            <el-tab-pane label="基础配置" name="basic">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="中文名称" prop="cnName">
                    <el-input
                      v-model="formData.cnName"
                      placeholder="请输入中文名称"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="英文名称" prop="enName">
                    <el-input
                      v-model="formData.enName"
                      placeholder="请输入英文名称"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="两行数编号" prop="catalogNumber">
                    <el-input
                      v-model="formData.catalogNumber"
                      placeholder="请输入两行数编号"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item
                    label="地面站分类标识"
                    prop="stationCatalogNumber"
                  >
                    <el-input
                      v-model="formData.stationCatalogNumber"
                      placeholder="请输入地面站分类标识"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="轨道倾角" prop="orbitDip">
                    <el-input
                      v-model="formData.orbitDip"
                      placeholder="请输入轨道倾角"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="轨道高度" prop="orbitHeight">
                    <el-input
                      v-model="formData.orbitHeight"
                      placeholder="请输入轨道高度"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="发射时间" prop="launchTime">
                    <el-date-picker
                      v-model="formData.launchTime"
                      type="date"
                      placeholder="选择发射时间"
                      value-format="YYYY-MM-DD"
                      style="width: 100%"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="在轨寿命" prop="lifeYear">
                    <el-input
                      v-model="formData.lifeYear"
                      placeholder="在轨寿命"
                    >
                      <template #suffix>年</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="信令码" prop="signCode">
                    <el-input
                      v-model="formData.signCode"
                      placeholder="请输入信令码"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="排序" prop="sort">
                    <el-input-number
                      v-model="formData.sort"
                      :min="0"
                      style="width: 100%"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="主任设计师" prop="chiefDesignerList">
                    <el-cascader
                      v-model="formData.chiefDesignerList"
                      :props="cascaderProps"
                      filterable
                      clearable
                      class="w-full"
                      :show-all-levels="false"
                      :options="user.userList"
                      placeholder="请选择主任设计师"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="运管负责人" prop="operationsManager">
                    <el-cascader
                      v-model="formData.operationsManager"
                      filterable
                      clearable
                      class="w-full"
                      :show-all-levels="false"
                      :options="user.userList"
                      placeholder="运管负责人"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="可用地面站" prop="stationIdList">
                    <el-cascader
                      style="width: 100%"
                      v-model="formData.stationIdList"
                      placeholder="请选择可用地面站"
                      filterable
                      :options="stationOptions"
                      :props="{
                        label: 'name',
                        value: 'id',
                        children: 'stationList',
                        multiple: true,
                      }"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="描述" prop="description">
                    <el-input
                      v-model="formData.description"
                      type="textarea"
                      :rows="3"
                      placeholder="请输入描述信息"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>

            <!-- 出厂参数 -->
            <el-tab-pane label="出厂参数" name="factory">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="卫星净重(kg)">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.factoryParameters!
                          .satelliteWeight
                      "
                      placeholder="请输入卫星净重"
                    >
                      <template #suffix>Kg</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="燃料质量(kg)">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.factoryParameters!.fuelMass
                      "
                      placeholder="请输入燃料质量"
                    >
                      <template #suffix>Kg</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="迎风面积">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.factoryParameters!
                          .windwardArea
                      "
                      placeholder="请输入迎风面积"
                    >
                      <template #suffix>
                        m
                        <sup>2</sup>
                      </template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="气阻系数">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.factoryParameters!
                          .dragCoefficient
                      "
                      placeholder="请输入气阻系数"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="光压面积">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.factoryParameters!
                          .solarPressureArea
                      "
                      placeholder="请输入光压面积"
                    >
                      <template #suffix>
                        m
                        <sup>2</sup>
                      </template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="光压系数">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.factoryParameters!
                          .solarPressureCoefficient
                      "
                      placeholder="请输入光压系数"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="任务描述">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.factoryParameters!
                          .taskDescription
                      "
                      type="textarea"
                      :rows="4"
                      placeholder="请输入任务描述"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>

            <!-- 在轨参数 -->
            <el-tab-pane label="在轨参数" name="inOrbit">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="TLE编码">
                    <el-input
                      v-model="formData.satelliteExpInfo!.inOrbit!.tleCode"
                      placeholder="请输入TLE编码"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="国内代码">
                    <el-input
                      v-model="formData.satelliteExpInfo!.inOrbit!.domesticCode"
                      placeholder="请输入国内代码"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="轨道描述">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.inOrbit!.orbitDescription
                      "
                      type="textarea"
                      :rows="4"
                      placeholder="请输入轨道描述"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>

            <!-- 轨控参数 -->
            <el-tab-pane label="轨控参数" name="orbitControl">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="推力F">
                    <el-input
                      v-model="formData.satelliteExpInfo!.orbitControl!.thrust"
                      placeholder="请输入推力F"
                    >
                      <template #suffix>mN</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="连续工作时间(h)">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.orbitControl!
                          .continuousOperationTime
                      "
                      style="width: 100%"
                      placeholder="请输入连续工作时间"
                    >
                      <template #prefix>
                        <span>≤</span>
                      </template>
                      <template #suffix>
                        <span>s</span>
                      </template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="可变轨能力Δa">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.orbitControl!
                          .variableOrbitCapability
                      "
                      placeholder="请输入可变轨能力Δa"
                    >
                      <template #suffix>m/轨</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="每轨可提供ΔI">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.orbitControl!
                          .numberOfPropulsion
                      "
                      placeholder="请输入每轨可提供ΔI"
                    >
                      <template #suffix>Ns/轨</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="剩余冲量(N·s)">
                    <el-input
                      v-model="
                        formData.satelliteExpInfo!.orbitControl!
                          .remainingImpulse
                      "
                      placeholder="请输入剩余总冲"
                    >
                      <template #suffix>(N·s)</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="备注">
                    <el-input
                      v-model="formData.satelliteExpInfo!.orbitControl!.remark"
                      type="textarea"
                      :rows="4"
                      placeholder="请输入备注信息"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>
          </el-tabs>
        </el-form>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saveLoading">
          保存
        </el-button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'
import { Picture, Upload } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'
import { findCascadePaths } from '@monorepo/utils'

import type {
  BStation,
  SaveSatelliteVo,
  ShowSatelliteVo,
} from '@/api/generated/sat-basic'
import eventbus from '@/utils/eventbus'
import { satelliteApi, stationApi } from '@/utils/generatedRequest'
import request from '@/utils/request'

const dialogVisible = ref(false)
const activeTab = ref('basic')
const formRef = ref<FormInstance>()
const saveLoading = ref(false)
const uploadLoading = ref(false)
const user = useUserStore()

// 默认头像
const defaultAvatar =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y1ZjVmNSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+5Y2r5pif5Zu+54mHPC90ZXh0Pjwvc3ZnPg=='

const cascaderProps = { multiple: true }
// 表单数据
const formData = ref<
  ShowSatelliteVo & {
    chiefDesignerList?: string[]
  }
>({
  id: '',
  cnName: '',
  avatar: '',
  status: true,
  enName: '',
  description: '',
  catalogNumber: '',
  stationCatalogNumber: '',
  orbitDip: '',
  orbitHeight: '',
  launchTime: '',
  lifeYear: 0,
  constellationId: '',
  signCode: '',
  sort: 0,
  chiefDesignerList: [],
  operationsManager: '',
  satelliteExpInfo: {
    factoryParameters: {
      satelliteWeight: undefined,
      fuelMass: undefined,
      windwardArea: undefined,
      dragCoefficient: undefined,
      solarPressureArea: undefined,
      solarPressureCoefficient: undefined,
      taskDescription: '',
    },
    inOrbit: {
      tleCode: '',
      domesticCode: '',
      orbitDescription: '',
    },
    orbitControl: {
      thrust: undefined,
      continuousOperationTime: undefined,
      variableOrbitCapability: undefined,
      numberOfPropulsion: undefined,
      remainingImpulse: undefined,
      remark: '',
    },
  },
})

// 表单校验规则
const rules = {
  chiefDesignerList: [
    {
      required: true,
      message: '请选择主任设计师',
      trigger: 'change',
    },
  ],
}

const stationOptions = ref<BStation[]>([])

onMounted(() => {
  stationApi.stationControllerSelectList({}).then((res) => {
    stationOptions.value = res.data.info || []
  })
})

const handleClose = () => {
  dialogVisible.value = false
  activeTab.value = 'basic'
  formRef.value?.resetFields()
}

const openDialog = (
  row: ShowSatelliteVo & { chiefDesignerList?: string[] }
) => {
  dialogVisible.value = true
  // 深拷贝数据并确保所有嵌套对象都存在
  formData.value = cloneDeep({
    ...row,
    chiefDesignerList: row.chiefDesignerList || [],
    satelliteExpInfo: {
      factoryParameters: {
        satelliteWeight: undefined,
        fuelMass: undefined,
        windwardArea: undefined,
        dragCoefficient: undefined,
        solarPressureArea: undefined,
        solarPressureCoefficient: undefined,
        taskDescription: '',
        ...row.satelliteExpInfo?.factoryParameters,
      },
      inOrbit: {
        tleCode: '',
        domesticCode: '',
        orbitDescription: '',
        ...row.satelliteExpInfo?.inOrbit,
      },
      orbitControl: {
        thrust: undefined,
        continuousOperationTime: undefined,
        variableOrbitCapability: undefined,
        numberOfPropulsion: undefined,
        remainingImpulse: undefined,
        remark: '',
        ...row.satelliteExpInfo?.orbitControl,
      },
    },
  })
}

// 头像上传前的校验
const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return true
}

// 头像文件改变时触发上传
const handleAvatarChange = async (file: any) => {
  const rawFile = file.raw as File
  if (!rawFile) return

  // 验证文件
  const isValid = beforeAvatarUpload(rawFile)
  if (!isValid) return

  try {
    uploadLoading.value = true

    // 创建 FormData 用于文件上传
    const formDataUpload = new FormData()
    formDataUpload.append('file', rawFile)

    // 使用项目提供的 postFile 方法进行文件上传
    const data = await request.postFile(
      `sat-basic/satellite/updateAvatar?satelliteId=${formData.value.id}`,
      formDataUpload
    )

    // @ts-ignore - data 类型需要根据实际返回值调整
    if (data.status) {
      ElMessage.success('图片上传成功')
      // @ts-ignore
      formData.value.avatar = data.info
      eventbus.$emit('searchSatellite')
    }
  } catch (error: any) {
    console.error('上传失败:', error)
  } finally {
    uploadLoading.value = false
  }
}

// 保存数据
const handleSave = async () => {
  if (formRef.value) {
    const valid = await formRef.value.validate((valid) => {
      if (!valid) {
        ElMessage.error('请选择主任设计师')
        return
      }
    })
    if (!valid) {
      return
    }
  }
  try {
    saveLoading.value = true

    let operationsManager = ''
    if (Array.isArray(formData.value.operationsManager)) {
      operationsManager =
        formData.value.operationsManager[
          formData.value.operationsManager.length - 1
        ]
    } else {
      operationsManager = formData.value.operationsManager || ''
    }

    let chiefDesignerList: string[] = []
    if (
      formData.value.chiefDesignerList &&
      Array.isArray(formData.value.chiefDesignerList[0])
    ) {
      chiefDesignerList = formData.value.chiefDesignerList.map(
        (item) => item[item.length - 1]
      )
    } else {
      chiefDesignerList = formData.value.chiefDesignerList || []
    }

    const saveData = {
      id: formData.value.id!,
      cnName: formData.value.cnName,
      enName: formData.value.enName,
      catalogNumber: formData.value.catalogNumber,
      stationCatalogNumber: formData.value.stationCatalogNumber,
      orbitDip: formData.value.orbitDip,
      orbitHeight: formData.value.orbitHeight,
      launchTime: formData.value.launchTime,
      description: formData.value.description,
      lifeYear: formData.value.lifeYear,
      chiefDesignerList: chiefDesignerList,
      operationsManager: operationsManager,
      satelliteExpInfo: formData.value.satelliteExpInfo!,
      stationIdList:
        formData.value.stationIdList?.map((item) =>
          Array.isArray(item) ? item[item.length - 1] : item
        ) || [],
    } as SaveSatelliteVo

    const { data } =
      await satelliteApi.satelliteControllerUpdateSatellite(saveData)

    if (data.status) {
      ElMessage.success('保存成功')
      dialogVisible.value = false
      activeTab.value = 'basic'
      // 通知列表刷新
      eventbus.$emit('searchSatellite')
    } else {
      ElMessage.error(data.msg || '保存失败')
    }
  } finally {
    saveLoading.value = false
  }
}

onMounted(() => {
  eventbus.$on('openEditSatelliteDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openEditSatelliteDialog')
})
</script>

<style lang="scss" scoped>
.edit-satellite-dialog {
  :deep(.el-dialog__body) {
    display: flex;
    flex-direction: column;
    height: calc(70vh - 140px);
    padding: 0;
    overflow: hidden;
  }

  .dialog-content {
    display: flex;
    height: 100%;
    overflow: hidden;
  }

  .satellite-avatar-section {
    width: 300px;
    min-width: 300px;
    padding: 24px;
    background: var(--fill-dark);
    display: flex;
    flex-direction: column;
    align-items: center;

    .avatar-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;

      .avatar-image {
        width: 200px;
        height: 200px;
        border-radius: 8px;
        overflow: hidden;
        background: var(--fill-light);

        .image-slot {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background: var(--fill-light);

          .el-icon {
            font-size: 48px;
          }
        }
      }

      .upload-btn {
        width: 120px;
      }
    }

    .satellite-basic-info {
      margin-top: 24px;
      width: 100%;

      h3 {
        font-size: 20px;
        font-weight: 600;
        margin-bottom: 16px;
        text-align: center;
      }

      .info-item {
        margin: 8px 0;
        font-size: 14px;
        line-height: 1.8;
        word-break: break-all;

        .label {
          opacity: 0.8;
          margin-right: 4px;
        }
      }
    }
  }

  .form-section {
    flex: 1;
    padding: 0 16px;
    overflow-y: auto;

    :deep(.el-tabs--border-card) {
      border: none;
      box-shadow: none;

      .el-tabs__content {
        padding: 24px;
        max-height: calc(100vh - 400px);
        overflow-y: auto;
        background-color: var(--fill-dark);
      }
    }

    :deep(.el-form-item) {
      margin-bottom: 20px;
    }
  }
}

:deep(.el-tabs__item) {
  font-size: 14px;
  font-weight: 500;
}

:deep(.el-tabs__item.is-active) {
  color: #667eea;
}
</style>
