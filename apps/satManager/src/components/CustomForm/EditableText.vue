<template>
  <div>
    <div v-if="!isEditing || disabled" @dblclick="startEditing">
      <slot :text="displayText">
        {{ displayText }}
      </slot>
    </div>
    <Textarea
      ref="inputRef"
      v-else-if="isTextarea"
      v-model="localValue"
      @blur="saveChanges"
      @keydown="handleKeydown"
      rows="2"
      class="w-full"
    />
    <InputText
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
import { InputText, Textarea } from 'primevue'

import { computed, ref, watch, watchEffect } from 'vue'

interface Props {
  disabled?: boolean
  modelValue: string
  placeholder?: string
  id?: string
  field?: string
  isTextarea?: boolean
  isEdit?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  placeholder: '点击编辑',
  id: '',
  field: '',
  isTextarea: false,
  isEdit: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'save', value: string, id: string, field?: string): void
}>()

const isEditing = ref(false)
const inputRef = ref<any>(null)
const localValue = ref(props.modelValue)

watchEffect(() => {
  localValue.value = props.modelValue
})

const displayText = computed(() => localValue.value || props.placeholder)

const startEditing = () => {
  isEditing.value = true
  localValue.value = props.modelValue
  setTimeout(() => {
    inputRef.value?.$el.focus()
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
  emit('update:modelValue', localValue.value)
  emit('save', localValue.value, props.id, props.field)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    isEditing.value = false
  } else if (event.key === 'Escape') {
    isEditing.value = false
    localValue.value = props.modelValue
  }
}
</script>

<style lang="scss" scoped>
.p-textarea {
  padding: 2px 6px !important;
  font-size: 12px !important;
  resize: none;
  border-color: #a9dfd8 !important;
  border-radius: 0 !important;
}

.p-inputtext {
  padding: 2px 6px !important;
  font-size: 12px !important;
}
</style>
