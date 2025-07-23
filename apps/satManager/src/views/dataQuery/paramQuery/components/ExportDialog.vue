<template>
  <div>
    <Dialog
      v-model:visible="visible"
      modal
      :style="{ width: '40%' }"
      :showHeader="false"
      contentClass="export-dialog"
      class="save-param-dialog"
    >
      <div class="export-dialog-content">
        <div class="header">
          <span>数据导出</span>
          <span class="close-icon cursor-pointer" @click="visible = false">
            <svg-icon icon-class="close" size="16px" color="#8e8e8e" />
          </span>
        </div>
        <div class="body">
          <div class="export-type">
            <div class="export-type-select">
              <FormItem label="导出格式" class="y-mr32 y-pl4" offset="8">
                <Select
                  v-model="form.exportType"
                  :options="exportTypeList"
                  optionLabel="label"
                  placeholder="请选择"
                  class="w-full md:w-56"
                  style="width: 160px"
                  :showClear="Boolean(form.exportType)"
                  dropdownIcon="pi pi-sort-down-fill"
                  overlayClass="y-data-select"
                >
                  <template #option="data">
                    <div class="flex w-full items-center justify-between">
                      <span>{{ data.option.label }}</span>
                      <span class="ml-2" v-show="data.selected">
                        <svg-icon
                          class="check"
                          icon-class="check"
                          size="16px"
                          color="#a9dfd8"
                        />
                      </span>
                    </div>
                  </template>
                </Select>
              </FormItem>
            </div>
          </div>
          <div class="export-config">
            <div class="title">导出配置</div>
            <div class="list flex flex-wrap">
              <div
                v-for="config of exportConfigList"
                :key="config.key"
                class="query-type flex items-center"
              >
                <Checkbox
                  v-model="form.config"
                  :inputId="config.key"
                  name="config"
                  :value="config.name"
                />
                <label
                  :for="config.key"
                  class="config-label ml-3 cursor-pointer select-none"
                >
                  {{ config.name }}
                </label>
              </div>
            </div>
          </div>
          <div class="export-param export-config">
            <div class="title">导出参数</div>
            <div class="check-all flex items-center">
              <Checkbox
                v-model="paramCheckedAll"
                inputId="param-checked-all"
                name="param-checked-all"
                value="全选"
              />
              <label
                class="config-label ml-3 cursor-pointer select-none"
                for="param-checked-all"
              >
                全选
              </label>
            </div>
            <div class="default flex items-center">
              <Checkbox
                v-model="form.config"
                name="default"
                inputId="default"
                value="默认分组"
              />
              <label
                class="config-label ml-3 cursor-pointer select-none"
                for="default"
              >
                默认分组
              </label>
            </div>
            <div class="list flex flex-wrap">
              <div
                v-for="config of exportConfigList"
                :key="config.key"
                class="query-type flex items-center"
              >
                <Checkbox
                  v-model="form.config"
                  :inputId="config.key"
                  name="config"
                  :value="config.name"
                />
                <label
                  :for="config.key"
                  class="config-label ml-3 cursor-pointer select-none"
                >
                  {{ config.name }}
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="footer flex w-full justify-end">
          <div class="export-btn">
            <Button type="primary" class="cancel" @click="visible = false">
              取消
            </Button>
            <Button type="primary" class="export">确定</Button>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Button } from 'primevue'

import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import FormItem from '@/components/CustomForm/FormItem.vue'

import Bus from '@/utils/eventbus'

const visible = ref(false)

const paramCheckedAll = ref(false)

const form = reactive({
  exportType: '',
  config: '',
})

const exportTypeList = [
  {
    label: '遥测数据',
    value: 'telemetry',
  },
  {
    label: '卫星数据',
    value: 'satellite',
  },
]

const exportConfigList = [
  { name: '指令日志', key: '11' },
  { name: '星上毫秒值', key: '22' },
  { name: '星时错误数据', key: '33' },
  { name: '星时错误数据', key: '33' },
  { name: '星时错误数据', key: '33' },
  { name: '星时错误数据', key: '33' },
  { name: '星时错误数据', key: '33' },
  { name: '星时错误数据', key: '33' },
  { name: '星时错误数据', key: '33' },
  { name: '星时错误数据', key: '33' },
]

onMounted(() => {
  // 接受查询参数
  Bus.$on('openExportDialog', (query: any) => {
    visible.value = true
  })
})

onBeforeUnmount(() => {
  // 移除事件监听器
  Bus.$off('openExportDialog')
})
</script>

<style scoped lang="scss">
.export-dialog-content {
  user-select: none;

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;

    span {
      padding: 1px 4px;
      font-size: 16px;
      text-align: center;
      border-radius: 2px;
      transform: translateY(-1px);
    }
  }

  .body {
    padding: 0 32px;
    margin: 12px 0;

    .form-item {
      :deep(label) {
        color: #8e8e8e;
      }
    }

    .p-checkbox-checked + .config-label {
      color: #e7eff9 !important;
    }

    .title {
      color: #8e8e8e;
    }

    .export-config {
      padding-left: 4px;
      margin-top: 16px;

      .list {
        padding-top: 14px;
        padding-left: 12px;

        .config-label {
          margin-right: 20px;
          color: #8e8e8e;
        }
      }

      .query-type {
        margin-bottom: 18px;
      }
    }

    .check-all {
      margin-top: 10px;
      margin-bottom: 10px;
    }

    .check-all,
    .default {
      padding-left: 12px;

      .config-label {
        color: #8e8e8e;
      }
    }

    .default {
      margin-bottom: 2px;
    }

    .export-param {
      .list {
        padding-top: 4px;

        .query-type {
          margin-bottom: 4px;
        }
      }
    }
  }

  .footer {
    padding: 12px 16px;

    button:first-child {
      margin-right: 12px;
    }

    .export-btn {
      .cancel {
        font-size: var(--text-10);
        font-style: normal;
        font-weight: 700;
        color: #8e8e8e;
        background-color: transparent;
        border: 0;

        &:hover {
          color: #fff;
        }
      }

      .export {
        width: 44px;
        height: 24px;
        font-size: var(--text-10);
        font-weight: 700;
        background-color: #a9dfd8;
        border: 0;
        border-radius: 4px;

        &:hover {
          background-color: #79d3c4;
        }
      }
    }
  }
}
</style>

<style lang="scss">
.save-param-dialog {
  padding: 0 !important;

  .export-dialog {
    padding: 0 !important;
  }

  .close-icon {
    &:hover {
      .svg-icon {
        use {
          fill: #fff;
        }
      }
    }
  }
}
</style>
