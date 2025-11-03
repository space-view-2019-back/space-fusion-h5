<template>
  <div class="toolbar">
    <!-- 基本属性工具组 -->

    <!-- <div class="tool-group quality-config"> -->
    <!-- <div class="group-title">质量确认</div>
      <div class="config-card">
        <div class="config-header">
          <div class="config-label">
            <span class="label-text">连续完成模式</span>
            <Switch
              v-model="isSequentialMode"
              :active-value="true"
              :inactive-value="false"
              @change="handleSequentialModeChange"
            />
          </div>
          <el-tooltip
            content="开启后，节点必须按顺序完成，上节点未完成则下节点无法完成"
            placement="left"
            effect="dark"
          >
            <el-icon class="help-icon">
              <QuestionFilled />
            </el-icon>
          </el-tooltip>
        </div>
      </div> -->
    <!-- </div> -->

    <div class="tool-group version-group">
      <!-- 流程版本标题 -->
      <div class="group-title">
        <el-icon><Document /></el-icon>
        <span>流程版本</span>
      </div>

      <!-- 创建新流程按钮 -->
      <div class="create-version-btn" @click="handleCreateNewVersion">
        <el-icon class="create-icon"><Plus /></el-icon>
        <span>创建新流程</span>
      </div>

      <!-- 版本列表 -->
      <div class="version-list">
        <div
          v-for="item in versionList"
          :key="item.id"
          class="version-card"
          :class="{
            latest: item.isLatest,
            'new-version': !item.id,
            active: item.id == currentVersion.id,
          }"
          @click="handleVersionMetaClick(item)"
        >
          <!-- 版本头部 -->
          <div class="version-header">
            <div class="version-number-tag" v-if="item.version">
              V{{ item.version }}
            </div>
            <div class="version-badges">
              <span v-if="item.isLatest" class="badge badge-latest">最新</span>
              <span
                v-if="item.status === publishedEnum.APPROVING"
                class="badge badge-published"
              >
                审批中
              </span>
              <span
                v-if="item.status === publishedEnum.APPROVAL_FAILED"
                class="badge badge-published"
              >
                审批失败
              </span>
              <span
                v-if="item.start == publishedEnum.PUBLISHED"
                class="badge badge-published"
              >
                已发布
              </span>
              <span
                v-else-if="item.status === publishedEnum.DRAFT"
                class="badge badge-draft"
              >
                草稿
              </span>
            </div>
          </div>

          <!-- 流程名称 -->
          <div class="version-name-row">
            <div class="version-name">{{ item.versionName }}</div>
            <el-icon
              v-if="!item.published"
              class="delete-icon"
              @click.stop="handleDeleteVersion(item)"
            >
              <Delete />
            </el-icon>
          </div>

          <!-- 版本详情 -->
          <div class="version-meta">
            <div class="meta-item">
              <span class="meta-label">创建</span>
              <span class="meta-value">{{ formatDate(item.createAt) }}</span>
            </div>
            <div
              v-if="item.updateAt && item.updateAt !== item.createAt"
              class="meta-item"
            >
              <span class="meta-label">更新</span>
              <span class="meta-value">{{ formatDate(item.updateAt) }}</span>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="versionList.length === 0" class="empty-state">
          <el-icon class="empty-icon"><FolderOpened /></el-icon>
          <span>暂无版本</span>
        </div>
      </div>
    </div>

    <!-- 通用模板工具组 -->
    <!-- <div class="tool-group">
      <div class="group-title">通用模板</div>
      <div
        class="tool-item"
        draggable="true"
        @dragstart="handleDragStart($event, 'common')"
      >
        <div class="icon common-icon">通</div>
        <span>通用空图</span>
      </div>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import {
  Clock,
  Delete,
  Document,
  Edit,
  FolderOpened,
  Plus,
  PriceTag,
  QuestionFilled,
  User,
} from '@element-plus/icons-vue'
import {
  deleteProcessPlanVersionApi,
  getProcessPlanDefinitionVersionDetailApi,
  getProcessPlanDefinitionVersionListApi,
} from '@quality/api/process'
import { publishedEnum } from '@quality/api/process'
import eventbus from '@quality/utils/eventbus'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Switch } from '@monorepo/ui'

interface Props {
  processPlanDefinition: any
}

const props = withDefaults(defineProps<Props>(), {
  processPlanDefinition: () => ({}),
})

const isSequentialMode = ref(false)

/**
 * 处理工具栏节点拖拽开始
 */
const handleDragStart = (event: DragEvent, nodeType: string) => {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData('nodeType', nodeType)
  }
}

const handleSequentialModeChange = (value: string | number | boolean) => {
  console.log(value, 'value')
  eventbus.$emit('sequentialModeChange', value)
}

const versionList = ref<any[]>([])
const getVersionList = async () => {
  const { status, info } = await getProcessPlanDefinitionVersionListApi(
    props.processPlanDefinition.id
  )
  if (status) {
    versionList.value = info
    currentVersion.value = versionList.value[0]
    if (versionList.value.length) {
      handleVersionMetaClick(currentVersion.value)
    }
  }
}

/**
 * 格式化日期
 */
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

/**
 * 创建新流程版本
 */
const handleCreateNewVersion = () => {
  if (
    versionList.value.find((item) => item.id === '') ||
    versionList.value.find((item) => item.status === publishedEnum.DRAFT)
  ) {
    ElMessage.warning('存在未发布版本，请先发布版本')
    return
  }

  versionList.value.unshift({
    id: '',
    version: 0,
    versionName: '新流程',
    createAt: new Date().toISOString(),
    updateAt: new Date().toISOString(),
    createBy: '',
    updateBy: '',
  })

  currentVersion.value = versionList.value[0]

  // 触发创建新版本事件
  eventbus.$emit('changeTargetVersion', {})
}

const currentVersion = ref<any>({})

const handleVersionMetaClick = async (item: any) => {
  currentVersion.value = item

  if (!item.id) {
    return
  }

  const { status, info } = await getProcessPlanDefinitionVersionDetailApi(
    item.id
  )
  if (status) {
    eventbus.$emit('changeTargetVersion', info)
  }
}

/**
 * 删除草稿版本
 */
const handleDeleteVersion = (item: any) => {
  ElMessageBox.confirm('确认删除该草稿版本吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      if (!item.id) {
        ElMessage.success('删除成功')
        getVersionList()
        return
      }

      // TODO: 调用删除 API
      const { status } = await deleteProcessPlanVersionApi(item.id)
      if (status) {
        ElMessage.success('删除成功')
        getVersionList()
      }
    })
    .catch(() => {
      // 取消删除
    })
}

eventbus.$on('refreshVersionProcessList', () => {
  getVersionList()
})

onBeforeUnmount(() => {
  eventbus.$off('refreshVersionProcessList')
})

onMounted(() => {
  getVersionList()
})
</script>

<style scoped lang="scss">
.toolbar {
  width: 200px;
  background: linear-gradient(
    135deg,
    var(--fill-light) 0%,
    var(--fill-dark) 100%
  );
  padding: 20px 10px;
  border-radius: 12px;
  overflow-y: auto;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.tool-group {
  margin-bottom: 24px;
}

.group-title {
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 12px;
  padding: 0 8px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.tool-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  margin-bottom: 8px;
  background: var(--fill-light);
  border-radius: 8px;
  cursor: grab;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);

  &:hover {
    background: var(--fill-dark);
    // transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:active {
    cursor: grabbing;
    transform: translateX(2px) scale(0.98);
  }

  .icon {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    margin-right: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
    color: var(--text-primary);
    flex-shrink: 0;
  }

  .start-icon {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  }

  .end-icon {
    background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%);
  }

  .process-icon {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  }

  .common-icon {
    background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  }

  span {
    color: var(--text-primary);
    font-size: 13px;
    font-weight: 500;
  }
}

// 质量确认配置样式
.quality-config {
  .config-card {
    background: var(--fill-light);
    border-radius: 12px;
    padding: 4px 12px;
    transition: all 0.3s ease;
  }

  .config-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .config-label {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;

    .label-icon {
      font-size: 18px;
      line-height: 1;
    }

    .label-text {
      color: var(--text-primary);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.3px;
    }
  }

  .help-icon {
    color: var(--text-placeholder);
    font-size: 18px;
    cursor: help;
    transition: all 0.2s ease;

    &:hover {
      color: #667eea;
      transform: scale(1.1);
    }
  }

  .config-content {
    display: flex;
    justify-content: center;
    padding: 8px 0;
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 版本组样式
.version-group {
  .group-title {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--text-primary);
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 12px;
    padding: 0 8px;
  }
}

.create-version-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  margin: 8px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.25);

  .create-icon {
    font-size: 16px;
    font-weight: bold;
  }

  &:hover {
    box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
  }
}

.version-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.version-card {
  background: var(--fill-light);
  border-radius: 8px;
  padding: 10px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1.5px solid transparent;
  cursor: pointer;
  animation: slideIn 0.3s ease;

  &:hover {
    background: var(--fill-dark);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }

  &.latest {
    border-color: #67c23a;
  }

  &.new-version {
    border-color: #cacaca;
  }

  &.active {
    border-color: #409eff;
    background: rgba(64, 158, 255, 0.15);
    box-shadow:
      0 0 0 1px rgba(64, 158, 255, 0.3),
      0 4px 12px rgba(64, 158, 255, 0.2);

    .version-name {
      color: #409eff;
      font-weight: 700;
    }

    .meta-label,
    .meta-value {
      color: var(--text-primary);
      opacity: 0.9;
    }
  }
}

.version-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  gap: 8px;
}

.version-number-tag {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: white;
  font-size: 12px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 4px;
  flex-shrink: 0;
  letter-spacing: 0.5px;
}

.version-name-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.version-name {
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  word-break: break-word;
  flex: 1;
}

.delete-icon {
  color: var(--text-placeholder);
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
  opacity: 0.6;

  &:hover {
    color: #f56c6c;
    opacity: 1;
    transform: scale(1.1);
  }
}

.version-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
  flex-shrink: 0;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  line-height: 1.2;
}

.badge-latest {
  background: #67c23a;
  color: white;
}

.badge-published {
  background: #409eff;
  color: white;
}

.badge-draft {
  background: #909399;
  color: white;
}

.version-meta {
  display: flex;
  gap: 12px;
  padding-top: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.meta-label {
  color: var(--text-primary);
  font-size: 10px;
  flex-shrink: 0;
  margin-right: 5px;
}

.meta-value {
  color: var(--text-primary);
  font-size: 11px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  gap: 8px;

  .empty-icon {
    font-size: 32px;
    color: var(--text-placeholder);
    opacity: 0.5;
  }

  span {
    color: var(--text-secondary);
    font-size: 12px;
  }
}
</style>
