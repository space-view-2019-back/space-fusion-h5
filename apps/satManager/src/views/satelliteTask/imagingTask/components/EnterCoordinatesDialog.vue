<template>
  <div class="enter-coordinates-dialog">
    <el-dialog v-model="visible" :modal="true" @close="close">
      <template #header>
        <div class="title">目标经纬度输入</div>
      </template>
      <el-form
        ref="ruleFormRef"
        :model="form"
        :rules="rules"
        label-position="left"
        label-width="100px"
        size="small"
      >
        <el-form-item label="目标类型" required>
          <el-select v-model="form.featureType">
            <el-option
              v-for="item in featureTypeOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="目标经纬度" prop="content">
          <el-input
            type="textarea"
            :rows="12"
            v-model="form.content"
            :placeholder="getPlaceholder"
            clearable
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="visible = false" size="small" type="info">
            取 消
          </el-button>
          <el-button type="primary" size="small" @click="addCustomTarget">
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import eventbus from '@/utils/eventbus'

interface FeatureTypeOption {
  value: number
  label: string
}

interface Form {
  featureType: number
  content: string
}

const ruleFormRef = ref()
const visible = ref(false)
const form = ref<Form>({
  featureType: 1,
  content: '',
})

const rules = {
  content: [
    {
      required: true,
      message: '请输入目标经纬度',
      trigger: 'blur',
    },
  ],
}

const featureTypeOption: FeatureTypeOption[] = [
  {
    value: 1,
    label: '点',
  },
  {
    value: 2,
    label: '多边形',
  },
]

const placeHolder = {
  point: '点目标示例（经度在前，纬度在后）：\n109.41 22.63 \n110.30 21.24',
  polygon:
    '多边形目标示例（经度在前，纬度在后）：\n109.41 22.63\n120.28 22.53\n120.28 24.43\n109.41 24.63 ',
}

const getPlaceholder = computed(() => {
  if (form.value.featureType === 1) {
    return placeHolder.point
  } else if (form.value.featureType === 2) {
    return placeHolder.polygon
  }
  return ''
})

const close = () => {
  // TODO: 需要实现 cancelActiveAllDrawTool
  // this.$parent.cancelActiveAllDrawTool()
}

const toggleDialogVisible = () => {
  visible.value = true
}

const addCustomTarget = () => {
  ruleFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      const lngLatArr: string[][] = []
      const content = form.value.content
      /* 根据用户输入获取经纬度数组 */
      const lineSplits = content.split('\n')
      // 匹配每行的数值
      const doubleRegex = /-?\d+\.?\d*/g
      let match
      for (const line of lineSplits) {
        const lnglat: string[] = []
        while ((match = doubleRegex.exec(line))) {
          lnglat.push(match[0])
        }
        if (lnglat.length === 2) {
          lngLatArr.push(lnglat)
        }
      }
      /* 判断用户输入的经纬度是否符合要求 */
      if (lngLatArr.length === 0) {
        ElMessage.error('请输入经纬度')
        return
      }
      if (form.value.featureType === 2 && lngLatArr.length < 3) {
        ElMessage.error('多边形目标至少需要三个点')
        return
      }
      /* 末尾插入第一条数据，令区域闭合 */
      if (
        form.value.featureType === 2 &&
        lngLatArr[0][0] !== lngLatArr[lngLatArr.length - 1][0] &&
        lngLatArr[0][1] !== lngLatArr[lngLatArr.length - 1][1]
      ) {
        lngLatArr.push(lngLatArr[0])
      }
      eventbus.$emit(
        'addCustomTarget',
        form.value.featureType === 2 ? 'Polygon' : 'Point',
        lngLatArr
      )
      ruleFormRef.value?.resetFields()
      visible.value = false
    }
  })
}

onMounted(() => {
  eventbus.$on('openEnterCoordinatesDialog', toggleDialogVisible)
})

onBeforeUnmount(() => {
  eventbus.$off('openEnterCoordinatesDialog')
})
</script>

<style lang="scss" scoped>
.enter-coordinates-dialog {
  :deep(.el-dialog) {
    width: 620px;
    background: rgba($color: #1c1c1c, $alpha: 0.7);
    backdrop-filter: blur(8px);
    border-radius: 10px;
    padding: 8px;
    .el-dialog__header {
      height: 37px;
      padding: 0;
      .title {
        height: 21px;
        line-height: 21px;
        display: inline-block;
        color: #fff;
        padding: 8px 16px;
        font-size: 12px;
        border-radius: 8px 8px 0px 0px;
        background: rgba($color: #262626, $alpha: 0.7);
      }
    }
    .el-dialog__body {
      padding: 8px;
      background: rgba($color: #262626, $alpha: 0.7);
      .el-form {
        .el-form-item {
          .el-form-item__label {
            color: #fff;
            font-size: 12px;
          }
          .el-input {
            .el-input__inner {
              color: #fff;
              font-size: 12px;
              background: rgba(28, 28, 28, 0.7);
              border: none;
            }
          }
          .el-textarea {
            .el-textarea__inner {
              font-size: 12px;
              color: #fff !important;
              background: rgba(28, 28, 28, 0.7);
              border: none;
              &::placeholder {
                color: #777; /* 设置占位符颜色为红色 */
              }
            }
          }
        }
      }
    }
    .el-dialog__footer {
      padding: 8px;
      background: rgba($color: #262626, $alpha: 0.7);
      .dialog-footer {
        .el-button {
          padding: 8px 12px;
          background: transparent;
          border: none;
        }
        .el-button--info {
          color: #909399;
        }
        .el-button--primary {
          color: #6dffe9;
          border: 1px solid #6dffe9;
        }
      }
    }
  }
}
</style>
