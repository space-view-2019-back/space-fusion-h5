<template>
  <div>
    <el-collapse
      v-if="templateDetail"
      v-model="activeCollapseItems"
      @change="onCollapseChange"
    >
      <el-collapse-item
        v-for="blockCategory in templateDetail.blockCategoryList"
        :key="blockCategory.id"
        :name="blockCategory.id"
      >
        <template #title>
          <div class="collapse-title">
            <span>
              {{
                BlockCategoryLabel[blockCategory.type] + '_' + blockCategory.name
              }}
            </span>
            <el-button
              v-if="blockCategory.type === BlockCategory.INSTRUCTION_BLOCK"
              @click.stop="onCustomDialogOpen(blockCategory)"
            >
              自定义输入
            </el-button>
          </div>
        </template>
        <!-- TODO: 指令块和数据块的详细内容展示需要根据实际业务逻辑完善 -->
        <!-- 指令块内容显示 -->
        <div v-if="blockCategory.type === BlockCategory.INSTRUCTION_BLOCK">
          <vxe-table
            :key="uuid"
            :data="blockCategory.instructionBlockCategoryDetailList"
            :edit-config="{ trigger: 'click', mode: 'cell' }"
            border="none"
            show-overflow
          >
            <vxe-column type="seq" title="序号" width="50"></vxe-column>
            <vxe-column field="description" title="描述" min-width="240"></vxe-column>
            <vxe-column field="offsetTime" title="星时偏移量" min-width="100"></vxe-column>
          </vxe-table>
        </div>

        <!-- 数据块内容显示 -->
        <div v-else-if="blockCategory.type === BlockCategory.DATA_BLOCK">
          <div class="data-block-content">
            <!-- TODO: 数据块详细内容展示 -->
            <p>数据块内容待实现</p>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <!-- 自定义输入对话框 -->
    <el-dialog
      v-model="customDialog.isVisible"
      custom-class="custom-define-template-dialog"
      append-to-body
    >
      <template #header>
        <div class="title">自定义模板内容</div>
      </template>
      <el-input
        v-model="customDialog.content"
        class="el-input-dark"
        size="small"
        :autosize="{ minRows: 20, maxRows: 20 }"
        :placeholder="customDialog.placeholder"
        type="textarea"
      />
      <template #footer>
        <div class="dialog-footer">
          <el-button type="info" @click="customDialog.isVisible = false">
            取 消
          </el-button>
          <el-button type="primary" @click="onCustomDialogConfirm">
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BlockCategory, BlockCategoryLabel } from '../enums'

interface TemplateDetail {
  blockCategoryList: any[]
}

interface Props {
  templateDetail?: TemplateDetail | null
}

const props = defineProps<Props>()

const activeCollapseItems = ref<string[]>([])
const userOptions = ref<Record<string, any>>({})
const uuid = ref('')
const customDialog = ref({
  isVisible: false,
  content: '',
  blockCategory: null as any,
  placeholder:
    '-1200  对日定向地影期对地为禁能  5653AAAA\n' +
    '-620  相对程控序列0_双相机成像任务开始_610s  2C010066\n' +
    '-4  可见曝光时间2000ms  0F994C26\n' +
    '-2  紫外曝光时间4000ms  0D99984C\n' +
    'T0  可见光相机成像  0F1100AA\n' +
    '+1  紫外相机成像  0D1100AA\n' +
    '+181  可见光相机待机  0F3300AA\n' +
    '+182  紫外相机待机  0D3300AA\n' +
    '+183  相对程控序列1_成像任务结束  2C010166',
})

/**
 * 用于解决Table样式错误问题
 */
const onCollapseChange = () => {
  uuid.value = Date.now().toString()
}

/**
 * 指令模板选项Getter
 */
const getUserOptions = () => {
  return userOptions.value
}

/**
 * 获取指令模板选项Setter
 */
const setUserOptions = (options: Record<string, any>) => {
  userOptions.value = options
}

/**
 * 模板自定义编辑框打开触发事件
 */
const onCustomDialogOpen = (blockCategory: any) => {
  customDialog.value = {
    isVisible: true,
    content: '',
    blockCategory: JSON.parse(JSON.stringify(blockCategory)),
    placeholder: customDialog.value.placeholder,
  }
}

/**
 * 模板自定义编辑框确定触发事件
 */
const onCustomDialogConfirm = () => {
  // TODO: 实现自定义模板确认逻辑
  ElMessage.success('指令模板临时变更成功！')
  customDialog.value.isVisible = false
}

/**
 * 重置数据
 */
const resetData = () => {
  activeCollapseItems.value = []
  userOptions.value = {}
  activeAllCollapseItem()
}

/**
 * 展开全部指令模板
 */
const activeAllCollapseItem = () => {
  if (props.templateDetail?.blockCategoryList) {
    activeCollapseItems.value = props.templateDetail.blockCategoryList.map(
      (item) => item.id
    )
  }
}

watch(
  () => props.templateDetail,
  () => {
    activeAllCollapseItem()
  },
  { immediate: true }
)

// 暴露方法给父组件
defineExpose({
  getUserOptions,
  setUserOptions,
  resetData,
})
</script>

<style lang="scss" scoped>
.collapse-title {
  font-weight: bold;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  width: 96%;
  color: #fff;
}

.data-block-content {
  color: #c7c5c5;
  padding: 10px;
}

:deep(.el-collapse) {
  border-color: transparent;
  .el-collapse-item__header {
    color: #c7c5c5 !important;
    background: transparent;
    padding: 0 10px;
    border-color: #666;
  }
  .el-collapse-item__wrap {
    background: transparent !important;
    border: none;
  }
  .el-collapse-item__content {
    color: #c7c5c5 !important;
    background: transparent !important;
    padding: 10px;
  }
}

:deep(.custom-define-template-dialog) {
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  padding: 8px;
  border-radius: 10px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .el-input-dark {
      border: none;
      textarea {
        border: none;
        color: #fff;
        font-size: 12px;
        background-color: #1d1d1d;
        border-color: #969899 !important;
        &:hover {
          border-color: lighten(#969899, 10%) !important;
        }
        &::placeholder {
          color: #777;
        }
      }
    }
  }
  .el-button {
    padding: 8px 12px;
    background: transparent !important;
    border: none !important;
  }
  .el-button--info {
    color: #909399;
  }
  .el-button--primary {
    color: #6dffe9;
    border: 1px solid #6dffe9 !important;
  }
}
</style>




