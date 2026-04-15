<template>
  <div class="from-config">
    <template v-if="config?.isLabel">
      <div class="property-label">标题</div>
      <Input v-model="selectedComponent.label" class="property" />
    </template>

    <template v-if="config?.isPlaceholder">
      <div class="property-label">提示文字</div>
      <Input v-model="selectedComponent.placeholder" class="property" />
    </template>

    <template v-if="config?.isOptions">
      <div>
        <div class="property-label">数据来源</div>

        <div class="property-group-child">
          <Select
            v-model="selectedComponent.props.dataType"
            class="property"
            @change="handleDataTypeChange"
          >
            <SelectOption value="custom" label="自定义" />
            <SelectOption value="dictionary" label="字典" />
            <!-- <SelectOption value="dataLinkage" label="数据联动" /> -->
          </Select>
        </div>

        <div v-if="selectedComponent.props.dataType === 'custom'">
          <div class="options-config">
            <div
              v-for="(option, index) in selectedComponent.props.options"
              :key="index"
              class="option-item"
            >
              <Input v-model="option.label" placeholder="选项名称" />
              <button @click="removeOption(index)" class="option-remove">
                <svg-icon
                  icon-class="remove"
                  size="18"
                  color="var(--error-color)"
                />
              </button>
            </div>
          </div>
          <button @click="addOption" class="add-option-btn">+ 添加选项</button>
        </div>

        <div v-if="selectedComponent.props.dataType === 'dictionary'">
          <div class="property-group-child">
            <Select
              v-model="selectedComponent.props.dictionaryId"
              class="property"
              @change="(val: any) => handleDictionaryChange(val)"
            >
              <SelectOption
                :value="item.value"
                :label="item.label"
                v-for="item in dictionaryList"
                :key="item.value"
              />
            </Select>
          </div>
        </div>
      </div>
    </template>

    <template v-if="config?.isDefaultValue">
      <div class="property-label">默认值</div>
      <!-- <div class="property-group-child" v-if="config?.showDataType">
        <Select
          v-model="selectedComponent.props.dataType"
          class="property"
          @change="handleDataTypeChange"
        >
          <SelectOption value="custom" label="自定义" />
          <SelectOption value="dataLinkage" label="数据联动" />
        </Select>
      </div> -->
      <div v-if="selectedComponent.props.dataType === 'custom'">
        <Input v-model="selectedComponent.defaultValue" class="property" />
      </div>
      <div v-if="selectedComponent.props.dataType === 'dictionary'">
        <Cascader
          class="property"
          :model-value="selectedComponent.defaultValue"
          style="width: 100%"
          :show-all-levels="false"
          :options="dictionaryInfoList"
          @update:model-value="handleCascaderChange"
          clearable
        />

        <!-- <Select v-model="selectedComponent.defaultValue" class="property">
          <SelectOption
            :value="item.value"
            :label="item.label"
            v-for="item in dictionaryInfoList"
            :key="item.value"
          />
        </Select> -->
      </div>
    </template>

    <template v-if="config?.isUnit">
      <div class="property-label">单位</div>
      <Input v-model="selectedComponent.unit" class="property" />
    </template>

    <template v-if="config?.isMultiple">
      <div class="property-label">是否多选</div>
      <Switch v-model="selectedComponent.multiple" class="property" />
    </template>

    <template v-if="config?.isStep">
      <div class="property-label">小数位数</div>
      <Input v-model="selectedComponent.decimalPlaces" class="property" />
    </template>

    <!-- 上传限制 -->
    <template v-if="config?.isLimit">
      <div class="property-label">上传数量限制</div>
      <Switch v-model="selectedComponent.props.isLimit" class="property" />
      <Input
        v-model="selectedComponent.props.limit"
        v-if="selectedComponent.props.isLimit"
        placeholder="请输入允许上传个数"
        class="property"
      />
    </template>

    <!-- 下载示例描述 -->
    <template v-if="config?.isFileExample">
      <CustomFormItem
        v-model="selectedComponent.defaultValue"
        label="上传示例文件"
        label-position="top"
        :inputFullWidth="true"
        showType="dialog"
        :formType="selectedComponent.type"
        :system-id="appStore.systemId"
        :is-mobile="true"
        :limit="1"
        @change="handleChangeFile"
      />

      <CustomFormItem
        v-model="selectedComponent.props.downloadExampleDescription"
        label="描述"
        label-position="top"
        :inputFullWidth="true"
        formType="input"
        type="textarea"
        :system-id="appStore.systemId"
        :is-mobile="true"
        :limit="1"
        :autosize="{ minRows: 1, maxRows: 3 }"
      />
    </template>

    <!-- 单个时间精度 -->
    <template v-if="config?.isDateType">
      <div class="property-label">时间精度</div>
      <Select v-model="selectedComponent.props.type" class="property">
        <SelectOption value="datePicker" label="年-月-日" />
        <SelectOption value="datetime" label="年-月-日 时:分:秒" />
      </Select>
    </template>

    <!-- 时间范围精度 -->
    <template v-if="config?.isDateRangeType">
      <div class="property-label">时间范围精度</div>
      <Select v-model="selectedComponent.props.type" class="property">
        <SelectOption value="daterange" label="年-月-日 - 年-月-日" />
        <SelectOption
          value="datetimerange"
          label="年-月-日 时:分:秒 - 年-月-日 时:分:秒"
        />
      </Select>
    </template>

    <!-- 时长计算 -->
    <template v-if="config?.isDuration">
      <div class="property-label">时长计算</div>
      <Switch v-model="selectedComponent.duration" class="property" />
      <div v-if="selectedComponent.duration" class="property-group-child">
        <div class="property-label">标题</div>
        <Input
          v-model="selectedComponent.durationTitle"
          placeholder="时长计算"
        />
      </div>
    </template>

    <!-- 联系方式 -->
    <template v-if="config?.isPhoneType">
      <div class="property-label">联系方式</div>
      <Select v-model="selectedComponent.props.phoneType" class="property">
        <SelectOption value="phone" label="手机" />
        <SelectOption value="tel" label="固定电话" />
      </Select>
    </template>

    <template v-if="config?.isRequired">
      <div class="property-label">是否必填</div>
      <Switch v-model="selectedComponent.required" class="property" />
    </template>

    <template v-if="config?.isPrint">
      <div class="property-label">是否展示</div>
      <Switch v-model="selectedComponent.print" class="property" />
    </template>

    <!-- 隐藏敏感信息 -->
    <template v-if="config?.isHideSensitive">
      <div class="property-label">隐藏敏感信息</div>
      <Switch
        v-model="selectedComponent.props.hideSensitive"
        class="property"
      />
    </template>

    <!-- 数据联动弹窗 -->
    <DataLinkageDialog v-model:visible="showLinkage" />
  </div>
</template>

<script setup lang="ts">
import { ref, toRef, watch } from 'vue'

import {
  Cascader,
  CustomFormItem,
  Input,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import dictionaryAPI from '../../../../api/low-code/dictionary'
import { DictionaryList, ReqUrlList } from '../../../../api/low-code/dictionary'
import { uploadFileApi } from '../../../../api/sat-basic/file'
import { useAppStore } from '../../../../store'
import { useDictionary } from '../../hooks/dictionary'
import DataLinkageDialog from './DataLinkageDialog.vue'

const props = defineProps<{
  config: any
  selectedComponent: any
}>()

const appStore = useAppStore()

// 同步更新 controlConfig 中的字段（支持嵌套的 controlConfig）
watch(
  () => props.selectedComponent?.placeholder,
  (newVal) => {
    if (props.selectedComponent?.controlConfig) {
      props.selectedComponent.controlConfig.placeholder = newVal
    }
    // 也同步更新嵌套的 controlConfig.controlConfig
    if (props.selectedComponent?.controlConfig?.controlConfig) {
      props.selectedComponent.controlConfig.controlConfig.placeholder = newVal
    }
  },
  { immediate: true }
)

watch(
  () => props.selectedComponent?.label,
  (newVal) => {
    if (props.selectedComponent?.controlConfig) {
      props.selectedComponent.controlConfig.label = newVal
    }
    if (props.selectedComponent?.controlConfig?.controlConfig) {
      props.selectedComponent.controlConfig.controlConfig.label = newVal
    }
  },
  { immediate: true }
)

watch(
  () => props.selectedComponent,
  () => {
    getDictionaryList('init')
  }
)

// 生成随机数value
const generateRandomValue = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  )
}

// 添加选项
const addOption = () => {
  if (props.selectedComponent && props.selectedComponent.props.options) {
    props.selectedComponent.props.options.push({
      label: `选项${props.selectedComponent.props.options.length + 1}`,
      value: generateRandomValue(),
    })
  }
}

// 移除选项
const removeOption = (index: number) => {
  if (props.selectedComponent && props.selectedComponent.props.options) {
    props.selectedComponent.props.options.splice(index, 1)
  }
}

const showLinkage = ref(false)
const handleDataTypeChange = (value: any) => {
  if (value === 'dataLinkage') {
    showLinkage.value = true
  }

  if (value === 'dictionary') {
    getDictionaryList()
  }
}

const {
  dictionaryList,
  getDictionaryList,
  handleDictionaryChange,
  dictionaryInfoList,
} = useDictionary(toRef(props, 'selectedComponent'))

const handleCascaderChange = (value: any) => {
  if (!value) {
    props.selectedComponent.defaultValue = ''
    return
  }

  props.selectedComponent.defaultValue = value[value.length - 1]
}

const handleChangeFile = async (value: any) => {
  if (!appStore.systemId) {
    return
  }
  const reqList = value.map((item: any) => {
    return uploadFileApi(appStore.systemId, item.raw)
  })
  const res = await Promise.all(reqList)
  const urlList = res.map((item: any) => item.info)
  props.selectedComponent.defaultFile = urlList
}
</script>

<style scoped lang="scss">
.from-config {
  display: flex;
  flex-direction: column;
  gap: 10px;

  :deep(.el-form-item) {
    margin-bottom: 0 !important;
    &::after {
      display: none;
    }
  }
}

.property-group-child {
  .property-label {
    margin-bottom: 10px;
  }
}

.property-group-child {
  margin: 10px 0;
}

/* 选项配置 */
.options-config {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.option-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid var(--border-dark);
  border-radius: 0.375rem;
  font-size: var(--text-12);

  &:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }
}

.option-remove {
  color: var(--error-color);
  background: none;
  border: none;
  cursor: pointer;

  &:hover {
    color: var(--error-color);
  }
}

.remove-icon {
  width: 1rem;
  height: 1rem;
}

.add-option-btn {
  width: 100%;
  padding: 0.75rem;
  border: 1px dashed var(--border-dark);
  border-radius: 0.375rem;
  background: none;
  color: var(--text-regular);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}
</style>
