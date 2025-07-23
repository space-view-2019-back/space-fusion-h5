<template>
  <div class="custom-select">
    <Select
      v-model="selected"
      editable
      :options="_options"
      optionLabel="label"
      :placeholder="props.placeholder"
      class="w-full md:w-56"
      @change="change"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'

const emit = defineEmits(['update:modelValue'])

type option = { label: string; id: string }

type PropsType = {
  options: option[]
  placeholder: string
  modelValue: option
  addOptions: boolean
}
const props = withDefaults(defineProps<PropsType>(), {
  options: () => [{ label: '', id: '' }],
  placeholder: '',
  addOptions: false,
})

const baseData = { label: '', id: '' }

const selected = ref<option>()
watch(
  [() => props.modelValue],
  () => {
    selected.value = props.modelValue
  },
  { immediate: true }
)

const _options = ref<PropsType['options']>([])

const _data = ref([{ ...baseData }])

const change = (e: any) => {
  if (typeof e.value == 'object') {
    emit('update:modelValue', e.value)
    return
  }

  if (!e.value) {
    _options.value = [..._data.value]
    return
  }

  _options.value = _options.value.filter((i) => i.label.indexOf(e.value) > -1)
  const _value = { label: e.value, id: e.value }
  if (props.addOptions) {
    _options.value.unshift(_value)
    selected.value = _value
    emit('update:modelValue', _value)
  }
}

onMounted(() => {
  _options.value = [..._data.value]
})

watch(
  [() => props.options],
  () => {
    _data.value = props.options
    change({ value: '' })
  },
  { immediate: true, deep: true }
)
</script>

<style scoped lang="scss"></style>
