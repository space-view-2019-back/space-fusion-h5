<template>
  <div>
    <div
      v-if="!isEditing || disabled"
      @dblclick="startEditing"
      :slotClass="slotClass"
    >
      <slot :text="displayText">
        {{ displayText }}
      </slot>
    </div>
    <el-input
      v-else-if="isTextarea"
      v-model="localValue"
      ref="inputRef"
      type="textarea"
      @blur="saveChanges"
      @keydown="handleKeydown"
      :rows="rows"
      class="w-full"
    />
    <el-input
      v-else
      v-model="localValue"
      ref="inputRef"
      @blur="saveChanges"
      @keydown="handleKeydown"
      class="w-full"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, watchEffect } from 'vue'

import { ElInput } from 'element-plus'

interface Props {
  disabled?: boolean
  modelValue: string
  placeholder?: string
  id?: string
  field?: string
  isTextarea?: boolean
  isEdit?: boolean
  slotClass?: string
  rows?: number
  enterSave?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  placeholder: '点击编辑',
  id: '',
  field: '',
  isTextarea: false,
  isEdit: false,
  slotClass: '',
  rows: 2,
  enterSave: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'save', value: string, id: string, field?: string): void
  (e: 'changeVisible', value: string, id: string, field?: string): void
}>()

const isEditing = ref(false)
const inputRef = ref<any>(null)
const localValue = ref(props.modelValue)
const originalValue = ref(props.modelValue)

watchEffect(() => {
  localValue.value = props.modelValue
})

const displayText = computed(() => localValue.value || props.placeholder)

const startEditing = () => {
  isEditing.value = true
  localValue.value = props.modelValue
  originalValue.value = props.modelValue
  setTimeout(() => {
    inputRef.value?.focus()
  })
}

watch(
  [() => props.isEdit],
  () => {
    if (props.isEdit) {
      startEditing()
    }
  },
  {
    immediate: true,
  }
)

const saveChanges = () => {
  isEditing.value = false
  emit('changeVisible', localValue.value, props.id, props.field)
  if (localValue.value !== originalValue.value) {
    emit('update:modelValue', localValue.value)
    emit('save', localValue.value, props.id, props.field)
  }
}

const handleKeydown = (event: Event | KeyboardEvent) => {
  if (props.enterSave) {
    if ((event as KeyboardEvent).key === 'Enter') {
      saveChanges()
      isEditing.value = false
      localValue.value = props.modelValue
    }
  }

  if ((event as KeyboardEvent).key === 'Enter' && !props.isTextarea) {
    saveChanges()
  } else if ((event as KeyboardEvent).key === 'Escape') {
    isEditing.value = false
    localValue.value = props.modelValue
  }
}
</script>

<style lang="scss" scoped>
.el-textarea__inner {
  padding: 2px 6px !important;
  font-size: 12px !important;
  resize: none;
  border-radius: 0 !important;
}

.el-input__inner {
  padding: 2px 6px !important;
  font-size: 12px !important;
}
</style>
