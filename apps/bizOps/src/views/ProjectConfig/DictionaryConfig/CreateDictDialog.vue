<template>
  <Dialog
    v-model:visible="visible"
    :title="mode === 'edit' ? '编辑字典' : '新增字典'"
    width="946px"
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <div class="form-container">
      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="88px"
        label-position="left"
      >
        <div class="form-grid">
          <FormItem label="字典名称" prop="name">
            <Input
              v-model="form.name"
              clearable
              maxlength="100"
              placeholder="请输入字典名称"
              :disabled="mode === 'edit'"
            />
          </FormItem>
          <FormItem label="显示标签" prop="label">
            <Input
              v-model="form.label"
              clearable
              maxlength="100"
              placeholder="请输入显示标签"
              :disabled="mode === 'edit'"
            />
          </FormItem>

          <FormItem label="值类型" prop="type" class="form-grid__full">
            <div
              class="type-tabs"
              :class="{ 'type-tabs--readonly': mode === 'edit' }"
            >
              <button
                v-for="item in typeCards"
                :key="item.value"
                type="button"
                class="type-tab"
                :class="{ active: form.type === item.value }"
                :disabled="mode === 'edit'"
                @click="handleTypeChange(item.value)"
              >
                {{ item.label }}
              </button>
            </div>
          </FormItem>

          <FormItem
            :label="valueFieldLabel"
            prop="value"
            class="form-grid__full"
          >
            <!-- 文本类型 -->
            <template v-if="form.type === CustomDictTypeEnum.TXT">
              <Input
                v-model="form.value"
                type="textarea"
                :rows="4"
                clearable
                placeholder="请输入文本值"
              />
            </template>

            <!-- 下拉列表：可视化选项编辑 -->
            <template v-else-if="form.type === CustomDictTypeEnum.SELECT">
              <div class="editor-panel">
                <div class="editor-panel__head">
                  <span class="editor-panel__title">选项列表</span>
                  <span class="editor-panel__hint">
                    拖拽左侧手柄调整顺序，保存时自动转为 JSON
                  </span>
                </div>
                <div class="editor-rows">
                  <div class="editor-row editor-row--header">
                    <span class="col-drag"></span>
                    <span class="col-index">#</span>
                    <span class="col-main">显示文案 (label)</span>
                    <span class="col-main">实际值 (value)</span>
                    <span class="col-action"></span>
                  </div>
                  <div ref="selectRowsRef" class="editor-rows__body">
                    <div
                      v-for="(opt, index) in selectOptions"
                      :key="opt.uid"
                      class="editor-row"
                    >
                      <span class="col-drag drag-handle" title="拖拽排序">
                        <el-icon><Rank /></el-icon>
                      </span>
                      <span class="col-index">{{ index + 1 }}</span>
                      <Input
                        v-model="opt.label"
                        clearable
                        placeholder="如：名称"
                        @input="syncSelectValue"
                      />
                      <Input
                        v-model="opt.value"
                        clearable
                        placeholder="如：name"
                        @input="syncSelectValue"
                      />
                      <Button
                        type="danger"
                        link
                        :icon="Delete"
                        :disabled="selectOptions.length <= 1"
                        @click="removeSelectOption(index)"
                      />
                    </div>
                  </div>
                </div>
                <Button
                  class="editor-panel__add"
                  type="primary"
                  link
                  :icon="Plus"
                  @click="addSelectOption"
                >
                  添加选项
                </Button>
              </div>
            </template>

            <!-- 对象类：轻量 JSON 代码编辑器 -->
            <template v-else>
              <JsonCodeEditor ref="jsonEditorRef" v-model="form.value" />
            </template>

            <!-- <div
            v-if="form.type === CustomDictTypeEnum.SELECT && form.value"
            class="value-preview"
          >
            <div class="value-preview__label">将提交的值</div>
            <pre class="value-preview__code">{{ form.value }}</pre>
          </div> -->
          </FormItem>
        </div>
      </Form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button @click="handleClose">取消</Button>
        <Button type="primary" :loading="loading" @click="handleSubmit">
          保存
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  CustomDictTypeEnum,
  CustomDictVO,
  normalizeCustomDictType,
  saveCustomDictApi,
} from '@bizOps/api/customDict'
import { Delete, Plus, Rank } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'

import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Form, FormItem, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import JsonCodeEditor from './JsonCodeEditor.vue'
import { toPrettyJsonString } from './parseFlexibleObject'

type DialogMode = 'create' | 'edit'

interface DictForm {
  id?: number | string
  name: string
  label: string
  value: string
  type: string
}

interface SelectOptionRow {
  uid: number
  label: string
  value: string
}

const visible = ref(false)
const loading = ref(false)
const mode = ref<DialogMode>('create')
const formRef = ref()
const jsonEditorRef = ref<InstanceType<typeof JsonCodeEditor>>()
const selectRowsRef = ref<HTMLElement>()
let selectSortable: Sortable | null = null
let uidSeed = 1

const form = reactive<DictForm>({
  name: '',
  label: '',
  value: '',
  type: CustomDictTypeEnum.TXT,
})

const selectOptions = ref<SelectOptionRow[]>([createSelectOption()])

const typeCards = [
  { value: CustomDictTypeEnum.TXT, label: '文本' },
  { value: CustomDictTypeEnum.SELECT, label: '下拉列表' },
  { value: CustomDictTypeEnum.JSON, label: '对象' },
]

const valueFieldLabel = computed(() => {
  if (form.type === CustomDictTypeEnum.SELECT) return '选项配置'
  if (form.type === CustomDictTypeEnum.JSON) return '对象配置'
  return '字典值'
})

const validateValue = (
  _rule: unknown,
  _value: string,
  callback: (err?: Error) => void
) => {
  if (form.type === CustomDictTypeEnum.TXT) {
    if (!form.value?.trim()) {
      callback(new Error('请输入字典值'))
      return
    }
    callback()
    return
  }

  if (form.type === CustomDictTypeEnum.SELECT) {
    const filled = selectOptions.value.filter(
      (item) => item.label.trim() || item.value.trim()
    )
    if (!filled.length) {
      callback(new Error('请至少添加一个选项'))
      return
    }
    const incomplete = filled.find(
      (item) => !item.label.trim() || !item.value.trim()
    )
    if (incomplete) {
      callback(new Error('选项的显示文案和实际值都需填写'))
      return
    }
    callback()
    return
  }

  // 对象类型：支持 { A:1 }，校验通过；保存时再转 JSON 字符串
  const validObject = jsonEditorRef.value?.validate?.()
  if (!validObject) {
    callback(
      new Error(
        '请输入合法对象或数组，例如 { A: 1 } 或 [{"label":"张三","value":"1"}]'
      )
    )
    return
  }
  callback()
}

const rules = {
  name: [{ required: true, message: '请输入字典名称', trigger: 'blur' }],
  label: [{ required: true, message: '请输入显示标签', trigger: 'blur' }],
  type: [{ required: true, message: '请选择值类型', trigger: 'change' }],
  value: [{ validator: validateValue, trigger: 'blur' }],
}

function createSelectOption(label = '', value = ''): SelectOptionRow {
  return { uid: uidSeed++, label, value }
}

const syncSelectValue = () => {
  const list = selectOptions.value
    .filter((item) => item.label.trim() || item.value.trim())
    .map((item) => ({
      label: item.label.trim(),
      value: item.value.trim(),
    }))
  form.value = list.length ? JSON.stringify(list) : ''
}

const destroySelectSortable = () => {
  selectSortable?.destroy()
  selectSortable = null
}

const initSelectSortable = async () => {
  await nextTick()
  // Dialog destroy-on-close 时内容可能晚一拍挂载
  if (!selectRowsRef.value) await nextTick()
  const el = selectRowsRef.value
  if (!el) return

  destroySelectSortable()
  selectSortable = Sortable.create(el, {
    animation: 150,
    handle: '.drag-handle',
    ghostClass: 'editor-row--ghost',
    chosenClass: 'editor-row--chosen',
    onEnd: (evt) => {
      const { oldIndex, newIndex } = evt
      if (oldIndex == null || newIndex == null || oldIndex === newIndex) {
        return
      }
      const list = selectOptions.value.slice()
      const [moved] = list.splice(oldIndex, 1)
      list.splice(newIndex, 0, moved)
      selectOptions.value = list
      syncSelectValue()
    },
  })
}

const addSelectOption = () => {
  selectOptions.value.push(createSelectOption())
}

const removeSelectOption = (index: number) => {
  if (selectOptions.value.length <= 1) return
  selectOptions.value.splice(index, 1)
  syncSelectValue()
}

watch([visible, () => form.type], ([isVisible, type]) => {
  if (isVisible && type === CustomDictTypeEnum.SELECT) {
    initSelectSortable()
  } else {
    destroySelectSortable()
  }
})

const parseSelectOptions = (raw?: string) => {
  if (!raw) {
    selectOptions.value = [createSelectOption()]
    return
  }
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length) {
      selectOptions.value = parsed.map((item) =>
        createSelectOption(String(item?.label ?? ''), String(item?.value ?? ''))
      )
      syncSelectValue()
      return
    }
  } catch {
    // ignore invalid json, fall through
  }
  selectOptions.value = [createSelectOption()]
}

const handleTypeChange = (type: string) => {
  if (mode.value === 'edit') return
  if (form.type === type) return
  form.type = type
  form.value = ''

  if (type === CustomDictTypeEnum.SELECT) {
    selectOptions.value = [createSelectOption()]
  } else if (type === CustomDictTypeEnum.JSON) {
    form.value = ''
  }

  nextTick(() => {
    formRef.value?.clearValidate('value')
  })
}

const resetForm = () => {
  Object.assign(form, {
    id: undefined,
    name: '',
    label: '',
    value: '',
    type: CustomDictTypeEnum.TXT,
  })
  selectOptions.value = [createSelectOption()]
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

const openDialog = (payload?: { mode?: DialogMode; row?: CustomDictVO }) => {
  mode.value = payload?.mode || 'create'
  resetForm()

  if (mode.value === 'edit' && payload?.row) {
    const row = payload.row
    const type = normalizeCustomDictType(row.type) || CustomDictTypeEnum.TXT
    let value = row.value || ''
    if (type === CustomDictTypeEnum.JSON && value) {
      value = toPrettyJsonString(value) || value
    }

    Object.assign(form, {
      id: row.id,
      name: row.name || '',
      label: row.label || '',
      value,
      type,
    })

    if (type === CustomDictTypeEnum.SELECT) {
      parseSelectOptions(row.value)
    }
  }

  visible.value = true
}

const handleClose = () => {
  visible.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (form.type === CustomDictTypeEnum.SELECT) {
    syncSelectValue()
  }

  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  // 对象类型：保存前统一转为紧凑 JSON 字符串
  let submitValue = form.value
  if (form.type === CustomDictTypeEnum.JSON) {
    const jsonText = jsonEditorRef.value?.toJsonString?.()
    if (!jsonText) {
      ElMessage.warning(
        '请输入合法对象或数组，例如 { A: 1 } 或 [{"label":"张三","value":"1"}]'
      )
      return
    }
    submitValue = jsonText
    form.value = jsonText
  }

  loading.value = true
  try {
    const payload = {
      name: form.name.trim(),
      label: form.label.trim(),
      value: submitValue,
      type: form.type,
      ...(mode.value === 'edit' && form.id !== undefined
        ? { id: form.id }
        : {}),
    }
    const { status } = await saveCustomDictApi(payload)
    if (status) {
      ElMessage.success(mode.value === 'edit' ? '保存成功' : '新增成功')
      handleClose()
      eventbus.$emit('queryCustomDictTable')
    }
  } catch (error) {
    console.error('保存自定义字典失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  eventbus.$on('openCustomDictDialog', openDialog)
})

onUnmounted(() => {
  destroySelectSortable()
  eventbus.$off('openCustomDictDialog')
})
</script>

<style lang="scss" scoped>
@use '../../../styles/formGrid.scss';

@use '../../../styles/formLabelAlign.scss';

.form-container {
  padding: 4px 4px 0;
}

.type-tabs {
  display: inline-flex;
  padding: 3px;
  border-radius: 8px;
  background: var(--fill-dark);
}

.type-tabs--readonly {
  opacity: 0.85;
  cursor: not-allowed;
}

.type-tab {
  min-width: 88px;
  height: 32px;
  padding: 0 14px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-regular);
  font-size: 13px;
  line-height: 32px;
  cursor: pointer;
  transition:
    color 0.15s ease,
    background-color 0.15s ease,
    box-shadow 0.15s ease;

  &:hover:not(:disabled) {
    color: var(--text-primary);
  }

  &.active {
    color: var(--primary-color);
    background: var(--fill-base);
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
  }

  &:disabled {
    cursor: not-allowed;
  }
}

.editor-panel {
  width: 100%;
}

.editor-panel__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.editor-panel__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.editor-panel__hint {
  font-size: 12px;
  color: var(--text-placeholder);
}

.editor-panel__add {
  margin-top: 4px;
}

.editor-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 4px;
}

.editor-rows__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  /* 约 10 行输入高度：10 * 32px + 9 * 8px gap */
  max-height: calc(10 * 32px + 9 * 8px);
  overflow-y: auto;
  padding-right: 2px;
}

.editor-row {
  display: grid;
  grid-template-columns: 24px 28px 1fr 1fr 32px;
  gap: 8px;
  align-items: center;

  &--header {
    font-size: 12px;
    color: var(--text-placeholder);
  }

  &--ghost {
    opacity: 0.55;
    background: var(--fill-dark);
  }

  &--chosen {
    background: var(--fill-base);
  }
}

.col-drag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  color: var(--text-regular);
}

.drag-handle {
  cursor: grab;
  user-select: none;

  &:active {
    cursor: grabbing;
  }
}

.col-index {
  text-align: center;
  font-size: 12px;
  color: var(--text-regular);
}

.col-action {
  width: 32px;
}

.value-preview {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--fill-dark);
  border: 1px dashed var(--border-color);
}

.value-preview__label {
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--text-placeholder);
}

.value-preview__code {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
